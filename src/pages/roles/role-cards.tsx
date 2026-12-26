import { useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, ShieldCheck, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import QueryKeys from "@/api/query-keys";
import { Permission, Role } from "@/api/roles/types";
import useRolePermission from "@/api/roles/use-role-permission";
import ConfirmAlert from "@/components/ui/alert-dialog/confirm-alert";
import { Button } from "@/components/ui/button";
import { isTopRole } from "@/lib/access";
import { getErrorMessage } from "@/lib/api-error";
import { refreshAccess } from "@/lib/http-client";
import { groupPermissions } from "./permission-groups";
import { missingFrom, permissionsOf } from "./role-permissions";

interface Change {
  role: Role;
  permission: Permission;
  action: "add" | "remove";
}

interface Props {
  roles: Role[];
  permissions: Permission[];
  onEdit: (role: Role) => void;
  /** After a permission was added or removed on this role. */
  onChanged: (role: Role) => void;
}

const everyoneWarning = (role: Role) =>
  role.value === "USER"
    ? " Everyone who registers on the portal has this role, so this applies to all of them immediately."
    : "";

/** Every role with its permissions; a permission can be added or removed. */
export default function RoleCards({
  roles,
  permissions,
  onEdit,
  onChanged,
}: Props) {
  const queryClient = useQueryClient();
  const { mutate, isPending, variables } = useRolePermission();
  const [confirming, setConfirming] = useState<Change | null>(null);
  const [chosen, setChosen] = useState<Record<number, string>>({});
  const [errors, setErrors] = useState<Record<number, string>>({});

  const run = ({ role, permission, action }: Change) => {
    setErrors((current) => ({ ...current, [role.id]: "" }));
    mutate(
      { role, permissionId: permission.id, action },
      {
        onSuccess: () => {
          toast.success(
            action === "add"
              ? `${permission.name} added to ${role.name}`
              : `${permission.name} removed from ${role.name}`,
          );
          if (action === "add") {
            setChosen((current) => ({ ...current, [role.id]: "" }));
          }
          queryClient.invalidateQueries({ queryKey: [QueryKeys.GET_ROLES] });
          // It may be one of the signed-in user's own roles.
          refreshAccess().catch(() => undefined);
          onChanged(role);
        },
        onError: (error) =>
          setErrors((current) => ({
            ...current,
            [role.id]: getErrorMessage(error, "Unable to change the role"),
          })),
      },
    );
  };

  const isBusy = (role: Role, permissionId?: number) =>
    isPending &&
    variables?.role.id === role.id &&
    (permissionId === undefined || variables.permissionId === permissionId);

  return (
    <div className="space-y-4">
      {roles.map((role) => {
        const top = isTopRole(role.value);
        const held = permissionsOf(role, permissions);
        const missing = missingFrom(role, permissions);
        const choice = chosen[role.id] ?? "";
        const toAdd = missing.find(({ id }) => String(id) === choice);
        return (
          <section
            key={role.id}
            aria-labelledby={`role-${role.id}`}
            className="rounded border bg-white p-4"
          >
            <header className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3
                  id={`role-${role.id}`}
                  className="flex items-center gap-2 text-lg font-semibold"
                >
                  {role.name}
                  <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-600">
                    {role.value}
                  </span>
                </h3>
                {role.description && (
                  <p className="text-sm text-slate-500">{role.description}</p>
                )}
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm text-slate-500">
                  {top ? "Every permission" : `${held.length} permissions`}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  label="Edit details"
                  icon={Pencil}
                  onClick={() => onEdit(role)}
                />
              </div>
            </header>

            {top ? (
              <p className="mt-3 flex items-center gap-2 text-sm text-slate-600">
                <ShieldCheck size={16} className="text-green-700" />
                {role.value === "GLOBALADMIN"
                  ? "A global admin always has every permission."
                  : "The server decides a super admin's permissions: every permission."}
              </p>
            ) : (
              <>
                {held.length === 0 ? (
                  <p className="mt-3 text-sm text-slate-500">
                    This role has no permissions yet.
                  </p>
                ) : (
                  <div className="mt-3 space-y-3">
                    {groupPermissions(held).map(
                      ({ title, permissions: group }) => (
                        <div key={title}>
                          <p className="mb-1 text-xs font-semibold uppercase text-slate-400">
                            {title}
                          </p>
                          <ul className="flex flex-wrap gap-2">
                            {group.map((permission) => (
                              <li
                                key={permission.id}
                                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 py-1 pl-3 pr-1 text-sm"
                                title={
                                  permission.description ?? permission.value
                                }
                              >
                                {permission.name}
                                <span className="font-mono text-xs text-slate-400">
                                  {permission.value}
                                </span>
                                <button
                                  type="button"
                                  aria-label={`Remove ${permission.name} from ${role.name}`}
                                  disabled={isPending}
                                  onClick={() =>
                                    setConfirming({
                                      role,
                                      permission,
                                      action: "remove",
                                    })
                                  }
                                  className="ml-1 rounded-full p-1 text-slate-500 hover:bg-red-100 hover:text-red-700 disabled:opacity-50"
                                >
                                  <X size={14} />
                                </button>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ),
                    )}
                  </div>
                )}

                {missing.length > 0 && (
                  <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-end">
                    <div className="flex-1">
                      <label
                        htmlFor={`add-${role.id}`}
                        className="mb-1 block text-sm font-medium text-gray-700"
                      >
                        Add a permission to {role.name}
                      </label>
                      <select
                        id={`add-${role.id}`}
                        value={choice}
                        onChange={(event) =>
                          setChosen((current) => ({
                            ...current,
                            [role.id]: event.target.value,
                          }))
                        }
                        className="text-sm"
                      >
                        <option value="">Choose a permission</option>
                        {groupPermissions(missing).map(
                          ({ title, permissions: group }) => (
                            <optgroup key={title} label={title}>
                              {group.map(({ id, name, value }) => (
                                <option key={id} value={id}>
                                  {name} ({value})
                                </option>
                              ))}
                            </optgroup>
                          ),
                        )}
                      </select>
                    </div>
                    <Button
                      type="button"
                      label="Add"
                      icon={Plus}
                      isLoading={isBusy(role) && variables?.action === "add"}
                      disabled={!toAdd || isPending}
                      className="bg-green-700 text-white hover:bg-green-700"
                      onClick={() => {
                        if (!toAdd) return;
                        const change: Change = {
                          role,
                          permission: toAdd,
                          action: "add",
                        };
                        if (role.value === "USER") setConfirming(change);
                        else run(change);
                      }}
                    />
                  </div>
                )}
              </>
            )}

            {errors[role.id] && (
              <p role="alert" className="mt-3 text-sm text-red-600">
                {errors[role.id]}
              </p>
            )}
          </section>
        );
      })}

      <ConfirmAlert
        open={!!confirming}
        title={
          confirming?.action === "add"
            ? `Add ${confirming.permission.name} to ${confirming.role.name}?`
            : `Remove ${confirming?.permission.name} from ${confirming?.role.name}?`
        }
        description={
          confirming
            ? (confirming.action === "add"
                ? `Everyone with the ${confirming.role.name} role will be able to do this.`
                : `Everyone with the ${confirming.role.name} role loses this permission, unless another of their roles gives it.`) +
              everyoneWarning(confirming.role)
            : ""
        }
        actionLabel={
          confirming?.action === "add" ? "Add permission" : "Remove permission"
        }
        handleClose={() => setConfirming(null)}
        handleSubmit={() => confirming && run(confirming)}
      />
    </div>
  );
}
