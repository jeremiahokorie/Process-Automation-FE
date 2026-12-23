import useGetPermissions from "@/api/roles/use-get-permissions";
import useGetRoles from "@/api/roles/use-get-roles";
import useMutatePermission from "@/api/roles/use-mutate-permission";
import useMutateRole from "@/api/roles/use-mutate-role";
import { Button } from "@/components/ui/button";
import ConfirmAlert from "@/components/ui/alert-dialog/confirm-alert";
import { CheckboxGroup, TextField } from "@/components/ui/forms";
import DataTableSSR from "@/components/ui/table/datatable-ssr";
import { getErrorMessage } from "@/lib/api-error";
import { refreshAccess } from "@/lib/http-client";
import { RequestMethod } from "@/types/enum";
import { RoleInputs, RoleSchema } from "@/validations/role-schema";
import { BUILT_IN_ROLES, Role } from "@/api/roles/types";
import { isTopRole } from "@/lib/access";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ColumnDef,
  PaginationState,
  VisibilityState,
} from "@tanstack/react-table";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { groupPermissions } from "./permission-groups";

const emptyRole: RoleInputs = {
  name: "",
  value: "",
  description: "",
  permissions: [],
};

type PermissionForm = {
  name: string;
  value: string;
  description: string;
};

const Roles = () => {
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>();
  const [{ pageIndex, pageSize }, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const [selectedRole, setSelectedRole] = useState<Role>();
  const [roleError, setRoleError] = useState("");

  const {
    data: roles = [],
    isLoading: rolesLoading,
    refetch: refetchRoles,
  } = useGetRoles();
  const {
    data: permissions,
    isLoading: permissionsLoading,
    refetch: refetchPermissions,
  } = useGetPermissions();

  const { mutateAsync: mutateRole, isPending: rolePending } = useMutateRole();
  const { mutateAsync: mutatePermission, isPending: permissionPending } =
    useMutatePermission();
  const roleForm = useForm<RoleInputs>({
    resolver: zodResolver(RoleSchema),
    defaultValues: emptyRole,
  });

  const permissionForm = useForm<PermissionForm>({
    defaultValues: {
      name: "",
      value: "",
      description: "",
    },
  });

  const permissionGroups = useMemo(
    () => groupPermissions(permissions ?? []),
    [permissions],
  );

  const closeEdit = () => {
    setSelectedRole(undefined);
    setRoleError("");
    roleForm.reset(emptyRole);
  };

  const pagination = useMemo(
    () => ({
      pageIndex,
      pageSize,
    }),
    [pageIndex, pageSize],
  );

  const roleColumns = useMemo<ColumnDef<Role>[]>(
    () => [
      {
        accessorKey: "serialNumber",
        header: "#",
        cell: ({ row }: any) => (
          <span className="font-bold uppercase">{row.index + 1}</span>
        ),
      },
      { accessorKey: "name", header: "Role Name" },
      { accessorKey: "value", header: "Role Value" },
      { accessorKey: "description", header: "Description" },
      {
        accessorKey: "permissionIds",
        header: "Permissions",
        cell: ({ row }) =>
          (permissions ?? [])
            .filter(({ id }) => row.original.permissionIds?.includes(id))
            .map(({ name }) => name)
            .join(", ") || "N/A",
      },
      {
        id: "action",
        header: "",
        cell: ({ row }: any) => (
          <Button
            type="button"
            variant="outline"
            size="sm"
            label="Edit"
            onClick={() => {
              const role = row.original;
              setRoleError("");
              setSelectedRole(role);
              roleForm.reset({
                name: role.name ?? "",
                value: role.value ?? "",
                description: role.description ?? "",
                permissions: (role.permissionIds ?? []).map(String),
              });
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        ),
      },
    ],
    [roleForm, permissions],
  );

  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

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
      closeEdit();
      refetchRoles();
      // It may be one of their own roles.
      refreshAccess().catch(() => undefined);
    } catch (err) {
      setRoleError(getErrorMessage(err, "Unable to save role"));
    }
  };

  const onCreateOrUpdateRole = roleForm.handleSubmit((values) =>
    selectedRole?.value === "USER" ? setIsConfirmOpen(true) : saveRole(values),
  );

  const onCreatePermission = permissionForm.handleSubmit(async (values) => {
    try {
      await mutatePermission(values);
      toast.success("Permission created successfully");
      permissionForm.reset();
      refetchPermissions();
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message || "Unable to create permission",
      );
    }
  });

  const permissionsError = roleForm.formState.errors.permissions;
  const isBuiltIn =
    !!selectedRole && BUILT_IN_ROLES.includes(selectedRole.value);
  // The server sets these roles' permissions, so they are shown read only.
  const hasAllPermissions = !!selectedRole && isTopRole(selectedRole.value);

  return (
    <div className="space-y-6">
      <section className="my-5 flex justify-between bg-gray-100 p-4 rounded">
        <h2 className="text-2xl font-semibold">Roles and Permission</h2>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <form
          onSubmit={onCreateOrUpdateRole}
          className="border rounded p-4 space-y-3 bg-white"
        >
          <h3 className="text-lg font-semibold">
            {selectedRole ? "Update Role" : "Create New Role"}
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
                onClick={closeEdit}
              />
            )}
          </div>
        </form>

        <form
          onSubmit={onCreatePermission}
          className="border rounded p-4 space-y-3 bg-white"
        >
          <h3 className="text-lg font-semibold">Create New Permission</h3>
          <TextField
            label="Name"
            name="name"
            control={permissionForm.control}
            placeholder="Permission name"
          />
          <TextField
            label="Value"
            name="value"
            control={permissionForm.control}
            placeholder="Permission value"
          />
          <TextField
            label="Description"
            name="description"
            control={permissionForm.control}
            placeholder="Permission description"
          />
          <Button
            type="submit"
            label="Create Permission"
            isLoading={permissionPending}
            className="bg-blue-700 text-white hover:bg-blue-700"
          />
        </form>
      </div>

      <div>
        <DataTableSSR
          data={roles}
          pageCount={1}
          totalRecords={roles.length}
          columns={roleColumns}
          isLoading={rolesLoading || permissionsLoading}
          isSearchable={false}
          pagination={pagination}
          setPagination={setPagination}
          pageSizeOptions={[5, 10, 20, 30, 50]}
          columnVisibility={columnVisibility}
          setColumnVisibility={setColumnVisibility}
        />
      </div>
      <ConfirmAlert
        open={isConfirmOpen}
        title="Change what every citizen can do?"
        description="Everyone who registers on the portal has this role. The change applies to all of them immediately."
        actionLabel="Save changes"
        handleClose={() => setIsConfirmOpen(false)}
        handleSubmit={() => saveRole(roleForm.getValues())}
      />
    </div>
  );
};

export default Roles;
