import useGetPermissions from "@/api/roles/use-get-permissions";
import useGetRoles from "@/api/roles/use-get-roles";
import useMapPermissionToRole from "@/api/roles/use-map-permission-to-role";
import useMutatePermission from "@/api/roles/use-mutate-permission";
import useMutateRole from "@/api/roles/use-mutate-role";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/forms";
import DataTableSSR from "@/components/ui/table/datatable-ssr";
import { RequestMethod } from "@/types/enum";
import {
  ColumnDef,
  PaginationState,
  VisibilityState,
} from "@tanstack/react-table";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

type RoleForm = {
  name: string;
  value: string;
  description: string;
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

  const [selectedRoleId, setSelectedRoleId] = useState<string>("");
  const [selectedPermissionId, setSelectedPermissionId] = useState<string>("");

  const {
    data: rolesData,
    isLoading: rolesLoading,
    refetch: refetchRoles,
  } = useGetRoles({
    page: pageIndex,
    size: pageSize,
  });
  const {
    data: permissionsData,
    isLoading: permissionsLoading,
    refetch: refetchPermissions,
  } = useGetPermissions();

  const { mutateAsync: mutateRole, isPending: rolePending } = useMutateRole();
  const { mutateAsync: mutatePermission, isPending: permissionPending } =
    useMutatePermission();
  const { mutateAsync: mapPermission, isPending: mapPending } =
    useMapPermissionToRole();

  const roleForm = useForm<RoleForm>({
    defaultValues: {
      name: "",
      value: "",
      description: "",
    },
  });

  const permissionForm = useForm<PermissionForm>({
    defaultValues: {
      name: "",
      value: "",
      description: "",
    },
  });

  const roles = useMemo(() => {
    if (Array.isArray(rolesData?.content)) return rolesData.content;
    if (Array.isArray(rolesData)) return rolesData;
    return [];
  }, [rolesData]);

  const permissions = useMemo(() => {
    if (Array.isArray(permissionsData?.content)) return permissionsData.content;
    if (Array.isArray(permissionsData)) return permissionsData;
    return [];
  }, [permissionsData]);

  const pagination = useMemo(
    () => ({
      pageIndex,
      pageSize,
    }),
    [pageIndex, pageSize],
  );

  const roleColumns = useMemo<ColumnDef<any>[]>(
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
        accessorKey: "permissions",
        header: "Permissions",
        cell: ({ row }: any) => {
          const rolePermissions = row.original?.permissions || [];
          if (!Array.isArray(rolePermissions) || rolePermissions.length === 0)
            return "N/A";
          return rolePermissions
            .map((item: any) => item.name || item.value)
            .join(", ");
        },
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
              roleForm.reset({
                name: row.original?.name || "",
                value: row.original?.value || "",
                description: row.original?.description || "",
              });
              setSelectedRoleId(String(row.original?.id || ""));
            }}
          />
        ),
      },
    ],
    [roleForm],
  );

  const onCreateOrUpdateRole = roleForm.handleSubmit(async (values) => {
    try {
      const selectedPermissionIds = selectedPermissionId
        ? [Number(selectedPermissionId)]
        : [];

      await mutateRole({
        requestMethod: selectedRoleId ? RequestMethod.PUT : RequestMethod.POST,
        id: selectedRoleId || undefined,
        requestPayload: {
          name: values.name,
          value: values.value,
          description: values.description,
          permissionIds: selectedPermissionIds,
        },
      });

      toast.success(
        selectedRoleId
          ? "Role updated successfully"
          : "Role created successfully",
      );
      setSelectedRoleId("");
      roleForm.reset();
      refetchRoles();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Unable to save role");
    }
  });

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

  const onMapPermission = async () => {
    try {
      if (!selectedRoleId || !selectedPermissionId) {
        toast.error("Please select both role and permission");
        return;
      }

      await mapPermission({
        roleId: selectedRoleId,
        permissionId: selectedPermissionId,
      });

      toast.success("Permission mapped to role successfully");
      refetchRoles();
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message || "Unable to map permission to role",
      );
    }
  };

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
            {selectedRoleId ? "Update Role" : "Create New Role"}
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
          />
          <TextField
            label="Description"
            name="description"
            control={roleForm.control}
            placeholder="Role description"
          />

          <div>
            <label className="text-sm font-medium">
              Select Permission (optional for create/update)
            </label>
            <select
              className="w-full border rounded px-3 py-2 mt-1"
              value={selectedPermissionId}
              onChange={(e) => setSelectedPermissionId(e.target.value)}
            >
              <option value="">-- Select permission --</option>
              {permissions.map((permission: any) => (
                <option key={permission.id} value={String(permission.id)}>
                  {permission.name} ({permission.value})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="submit"
              label={selectedRoleId ? "Update Role" : "Create Role"}
              isLoading={rolePending}
              className="bg-green-700 text-white hover:bg-green-700"
            />
            {selectedRoleId && (
              <Button
                type="button"
                variant="outline"
                label="Clear Edit"
                onClick={() => {
                  setSelectedRoleId("");
                  roleForm.reset();
                }}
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

      <div className="border rounded p-4 bg-white space-y-3">
        <h3 className="text-lg font-semibold">Map Permission to Role</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          <div>
            <label className="text-sm font-medium">Select Role</label>
            <select
              className="w-full border rounded px-3 py-2 mt-1"
              value={selectedRoleId}
              onChange={(e) => setSelectedRoleId(e.target.value)}
            >
              <option value="">-- Select role --</option>
              {roles.map((role: any) => (
                <option key={role.id} value={String(role.id)}>
                  {role.name} ({role.value})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium">Select Permission</label>
            <select
              className="w-full border rounded px-3 py-2 mt-1"
              value={selectedPermissionId}
              onChange={(e) => setSelectedPermissionId(e.target.value)}
            >
              <option value="">-- Select permission --</option>
              {permissions.map((permission: any) => (
                <option key={permission.id} value={String(permission.id)}>
                  {permission.name} ({permission.value})
                </option>
              ))}
            </select>
          </div>
        </div>
        <Button
          type="button"
          label="Add Permission To Role"
          onClick={onMapPermission}
          isLoading={mapPending}
          className="bg-purple-700 text-white hover:bg-purple-700"
        />
      </div>

      <div>
        <DataTableSSR
          data={roles || []}
          pageCount={rolesData?.totalPages || 1}
          totalRecords={rolesData?.totalElements || roles.length}
          columns={roleColumns}
          isLoading={rolesLoading || permissionsLoading}
          pagination={pagination}
          setPagination={setPagination}
          pageSizeOptions={[5, 10, 20, 30, 50]}
          columnVisibility={columnVisibility}
          setColumnVisibility={setColumnVisibility}
        />
      </div>
    </div>
  );
};

export default Roles;
