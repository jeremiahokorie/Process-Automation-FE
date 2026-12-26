import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { BUILT_IN_ROLES, Permission, Role } from "@/api/roles/types";
import useMutateRole from "@/api/roles/use-mutate-role";
import ConfirmAlert from "@/components/ui/alert-dialog/confirm-alert";
import { Button } from "@/components/ui/button";
import { CheckboxGroup, TextField } from "@/components/ui/forms";
import { isTopRole } from "@/lib/access";
import { getErrorMessage } from "@/lib/api-error";
import { refreshAccess } from "@/lib/http-client";
import { RequestMethod } from "@/types/enum";
import { RoleInputs, RoleSchema } from "@/validations/role-schema";
import { groupPermissions } from "./permission-groups";

const emptyRole: RoleInputs = {
  name: "",
  value: "",
  description: "",
  permissions: [],
};

interface Props {
  permissions?: Permission[];
  permissionsLoading: boolean;
  /** The role being edited, or none to create one. */
  selectedRole?: Role;
  onDone: () => void;
  onSaved: () => void;
}

/** Creates a role, or edits one's name, value, description and permissions. */
export default function RoleForm({
  permissions,
  permissionsLoading,
  selectedRole,
  onDone,
  onSaved,
}: Props) {
  const [roleError, setRoleError] = useState("");
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const { mutateAsync: mutateRole, isPending: rolePending } = useMutateRole();
  const roleForm = useForm<RoleInputs>({
    resolver: zodResolver(RoleSchema),
    defaultValues: emptyRole,
  });

  // Only `reset` here: `useForm()` returns a new object whenever the form
  // changes, so depending on it would reset in an endless loop.
  const { reset } = roleForm;
  useEffect(() => {
    setRoleError("");
    reset(
      selectedRole
        ? {
            name: selectedRole.name ?? "",
            value: selectedRole.value ?? "",
            description: selectedRole.description ?? "",
            permissions: (selectedRole.permissionIds ?? []).map(String),
          }
        : emptyRole,
    );
  }, [selectedRole, reset]);

  const permissionGroups = useMemo(
    () => groupPermissions(permissions ?? []),
    [permissions],
  );

  const saveRole = async (values: RoleInputs) => {
    setRoleError("");
    try {
      await mutateRole({
        requestMethod: selectedRole ? RequestMethod.PUT : RequestMethod.POST,
        id: selectedRole?.id,
        requestPayload: {
          name: values.name,
          value: values.value,
          description: values.description,
          // All of them: the API replaces the role's permissions with these.
          permissionIds: values.permissions.map(Number),
        },
      });

      toast.success(
        selectedRole
          ? "Role updated successfully"
          : "Role created successfully",
      );
      onDone();
      onSaved();
      // It may be one of their own roles.
      refreshAccess().catch(() => undefined);
    } catch (err) {
      setRoleError(getErrorMessage(err, "Unable to save role"));
    }
  };

  const onSubmit = roleForm.handleSubmit((values) =>
    selectedRole?.value === "USER" ? setIsConfirmOpen(true) : saveRole(values),
  );

  const permissionsError = roleForm.formState.errors.permissions;
  const isBuiltIn =
    !!selectedRole && BUILT_IN_ROLES.includes(selectedRole.value);
  // The server sets these roles' permissions, so they are shown read only.
  const hasAllPermissions = !!selectedRole && isTopRole(selectedRole.value);

  return (
    <form
      id="role-form"
      onSubmit={onSubmit}
      className="border rounded p-4 space-y-3 bg-white"
    >
      <h3 className="text-lg font-semibold">
        {selectedRole ? `Update Role: ${selectedRole.name}` : "Create New Role"}
      </h3>
      <TextField
        label="Name"
        name="name"
        control={roleForm.control}
        placeholder="Role name"
      />
      <TextField
        label="Value"
        name="value"
        control={roleForm.control}
        placeholder="Role value"
        readOnly={isBuiltIn}
        className={isBuiltIn ? "bg-gray-100 text-gray-500" : undefined}
      />
      <p className="text-xs text-slate-500">
        {isBuiltIn
          ? "The portal relies on this value, so it cannot be changed."
          : "Saved in upper case with underscores, for example FIELD_OFFICER."}
      </p>
      <TextField
        label="Description"
        name="description"
        control={roleForm.control}
        placeholder="Role description"
      />

      <fieldset className="space-y-3">
        <legend className="text-sm font-medium">Permissions</legend>
        {hasAllPermissions && (
          <p className="text-xs text-slate-500">
            {selectedRole?.value === "GLOBALADMIN"
              ? "A global admin always has every permission."
              : "The server decides a super admin's permissions."}
          </p>
        )}
        {permissionsLoading && (
          <p className="text-sm text-slate-500">Loading permissions...</p>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          {permissionGroups.map(({ title, permissions: group }) => (
            <CheckboxGroup
              key={title}
              title={title}
              name="permissions"
              control={roleForm.control}
              disabled={hasAllPermissions}
              options={group.map(({ id, name, value }) => ({
                value: String(id),
                label: `${name} (${value})`,
              }))}
            />
          ))}
        </div>
        {permissionsError && (
          <p role="alert" className="text-sm text-red-600">
            {permissionsError.message}
          </p>
        )}
      </fieldset>

      {roleError && (
        <p role="alert" className="text-sm text-red-600">
          {roleError}
        </p>
      )}

      <div className="flex items-center gap-2">
        <Button
          type="submit"
          label={selectedRole ? "Update Role" : "Create Role"}
          isLoading={rolePending}
          // Saving before the permissions arrive would remove them all.
          disabled={rolePending || !permissions}
          className="bg-green-700 text-white hover:bg-green-700"
        />
        {selectedRole && (
          <Button
            type="button"
            variant="outline"
            label="Clear Edit"
            onClick={onDone}
          />
        )}
      </div>
      <ConfirmAlert
        open={isConfirmOpen}
        title="Change what every citizen can do?"
        description="Everyone who registers on the portal has this role. The change applies to all of them immediately."
        actionLabel="Save changes"
        handleClose={() => setIsConfirmOpen(false)}
        handleSubmit={() => saveRole(roleForm.getValues())}
      />
    </form>
  );
}
