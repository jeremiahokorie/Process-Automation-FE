import { useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Info, UserPlus } from "lucide-react";
import { useMemo, useState } from "react";
import Select from "react-select";
import { toast } from "sonner";
import QueryKeys from "@/api/query-keys";
import { Permission, Role } from "@/api/roles/types";
import useAssignRole from "@/api/users/use-assign-role";
import useGetAllUsers, { UserSummary } from "@/api/users/use-get-all-users";
import ConfirmAlert from "@/components/ui/alert-dialog/confirm-alert";
import { Button } from "@/components/ui/button";
import useAccess from "@/hooks/use-access";
import { getErrorMessage } from "@/lib/api-error";
import { getTokenEmail } from "@/lib/auth-token";
import { refreshAccess } from "@/lib/http-client";
import useAuthStore from "@/stores/user-store";
import { groupPermissions } from "./permission-groups";
import { permissionsOf, userPermission } from "./role-permissions";

interface Props {
  roles: Role[];
  permissions: Permission[];
}

const userLabel = (user: UserSummary) => {
  const name = [user.firstName, user.lastName].filter(Boolean).join(" ");
  return name ? `${name} (${user.email})` : (user.email ?? `User ${user.id}`);
};

/**
 * The API gives users permissions only through their roles, so a permission is
 * given to a user by adding a role that has it.
 */
export default function UserPermission({ roles, permissions }: Props) {
  const queryClient = useQueryClient();
  const ownEmail = getTokenEmail(useAuthStore((state) => state.token));
  const { canManageRole } = useAccess();
  const {
    data: users = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useGetAllUsers();
  const { mutate: assignRole, isPending } = useAssignRole();
  const [userId, setUserId] = useState<number | null>(null);
  const [permissionId, setPermissionId] = useState<number | null>(null);
  const [confirmRole, setConfirmRole] = useState<Role | null>(null);
  const [assignError, setAssignError] = useState("");

  const user = users.find(({ id }) => id === userId);
  const permission = permissions.find(({ id }) => id === permissionId);

  const userOptions = useMemo(
    () => users.map((u) => ({ value: u.id, label: userLabel(u) })),
    [users],
  );
  const permissionOptions = useMemo(
    () =>
      groupPermissions(permissions).map(({ title, permissions: group }) => ({
        label: title,
        options: group.map(({ id, name, value }) => ({
          value: id,
          label: `${name} (${value})`,
        })),
      })),
    [permissions],
  );

  const result =
    user && permission
      ? userPermission(user.roles ?? [], permission.id, roles)
      : null;
  const offered = (result?.canBeGrantedBy ?? []).filter(({ value }) =>
    canManageRole(value),
  );

  const assign = (role: Role) => {
    if (!user) return;
    setAssignError("");
    assignRole(
      { userId: user.id, roleId: role.id },
      {
        onSuccess: ({ roleName }) => {
          toast.success("Role added", {
            description: `${user.email} now has: ${roleName}.`,
          });
          queryClient.invalidateQueries({
            queryKey: [QueryKeys.GET_ALL_USERS],
          });
          queryClient.invalidateQueries({ queryKey: [QueryKeys.GET_USERS] });
          if (user.email?.toLowerCase() === ownEmail) {
            refreshAccess().catch(() => undefined);
          }
        },
        onError: (err) =>
          setAssignError(getErrorMessage(err, "Unable to add the role")),
      },
    );
  };

  return (
    <div className="space-y-4 rounded border bg-white p-4">
      <div>
        <h3 className="text-lg font-semibold">Give a user a permission</h3>
        <p className="mt-1 flex items-start gap-2 text-sm text-slate-600">
          <Info size={16} className="mt-0.5 shrink-0 text-blue-600" />
          The portal gives people permissions through their roles. Choose a
          person and a permission to see whether they have it, and add a role
          that gives it to them.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label
            htmlFor="permission-user"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            User
          </label>
          <Select
            inputId="permission-user"
            options={userOptions}
            isLoading={isLoading}
            isClearable
            placeholder="Search by name or email"
            value={userOptions.find(({ value }) => value === userId) ?? null}
            onChange={(option) => {
              setUserId(option?.value ?? null);
              setAssignError("");
            }}
          />
          {isError && (
            <p role="alert" className="mt-1 text-sm text-red-600">
              {getErrorMessage(error, "The users could not be loaded.")}{" "}
              <button
                type="button"
                className="underline"
                onClick={() => refetch()}
              >
                Try again
              </button>
            </p>
          )}
        </div>
        <div>
          <label
            htmlFor="permission-choice"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            Permission
          </label>
          <Select
            inputId="permission-choice"
            options={permissionOptions}
            isClearable
            placeholder="Search permissions"
            value={
              permissionOptions
                .flatMap(({ options }) => options)
                .find(({ value }) => value === permissionId) ?? null
            }
            onChange={(option) => {
              setPermissionId(option?.value ?? null);
              setAssignError("");
            }}
          />
        </div>
      </div>

      {user && (
        <p className="text-sm text-slate-600">
          <span className="font-medium text-slate-800">{userLabel(user)}</span>{" "}
          has the roles: {user.roleName || user.roles?.join(", ") || "none"}.
        </p>
      )}

      {result && permission && (
        <div className="space-y-3">
          {result.grantedBy.length > 0 ? (
            <p className="flex items-start gap-2 rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-800">
              <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
              <span>
                They already have <strong>{permission.name}</strong> through:{" "}
                {result.grantedBy.map(({ name }) => name).join(", ")}.
              </span>
            </p>
          ) : offered.length > 0 ? (
            <>
              <p className="text-sm text-slate-700">
                They do not have <strong>{permission.name}</strong>. Adding one
                of these roles gives it to them, together with the role&apos;s
                other permissions:
              </p>
              <ul className="space-y-2">
                {offered.map((role) => (
                  <li
                    key={role.id}
                    className="flex flex-col gap-2 rounded-md border p-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="font-medium text-slate-900">{role.name}</p>
                      <p className="text-xs text-slate-500">
                        {permissionsOf(role, permissions)
                          .map(({ name }) => name)
                          .join(", ")}
                      </p>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      label={`Add ${role.name} role`}
                      icon={UserPlus}
                      isLoading={isPending}
                      disabled={isPending}
                      className="shrink-0 bg-green-700 text-white hover:bg-green-700"
                      onClick={() => setConfirmRole(role)}
                    />
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
              No role you can give has <strong>{permission.name}</strong>. Add
              it to a role on the Roles tab first, then give that role to this
              person.
            </p>
          )}
          {assignError && (
            <p role="alert" className="text-sm text-red-600">
              {assignError}
            </p>
          )}
        </div>
      )}

      <ConfirmAlert
        open={!!confirmRole}
        title={`Add the ${confirmRole?.name} role to ${user?.email}?`}
        description={`They get ${permission?.name} and every other permission of the ${confirmRole?.name} role. Their other roles stay.`}
        actionLabel="Add role"
        handleClose={() => setConfirmRole(null)}
        handleSubmit={() => confirmRole && assign(confirmRole)}
      />
    </div>
  );
}
