import { useState } from "react";
import { Role } from "@/api/roles/types";
import useGetPermissions from "@/api/roles/use-get-permissions";
import useGetRoles from "@/api/roles/use-get-roles";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getErrorMessage } from "@/lib/api-error";
import PermissionsList from "./permissions-list";
import RoleCards from "./role-cards";
import RoleForm from "./role-form";
import UserPermission from "./user-permission";

type Tab = "roles" | "permissions" | "users";

/** Global admins: roles, their permissions, and giving people permissions. */
const Roles = () => {
  const [tab, setTab] = useState<Tab>("roles");
  const [selectedRole, setSelectedRole] = useState<Role>();

  const {
    data: roles = [],
    isLoading: rolesLoading,
    error: rolesError,
    refetch: refetchRoles,
  } = useGetRoles();
  const {
    data: permissions,
    isLoading: permissionsLoading,
    error: permissionsError,
    refetch: refetchPermissions,
  } = useGetPermissions();

  const loadError = rolesError || permissionsError;

  const edit = (role: Role) => {
    setSelectedRole(role);
    document
      .getElementById("role-form")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="space-y-6">
      <section className="my-5 flex justify-between bg-gray-100 p-4 rounded">
        <h2 className="text-2xl font-semibold">Roles and Permission</h2>
      </section>

      {loadError && (
        <p
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {getErrorMessage(
            loadError,
            "Roles or permissions could not be loaded.",
          )}{" "}
          <button
            type="button"
            className="underline"
            onClick={() => {
              refetchRoles();
              refetchPermissions();
            }}
          >
            Try again
          </button>
        </p>
      )}

      <Tabs value={tab} onValueChange={(value) => setTab(value as Tab)}>
        <TabsList>
          <TabsTrigger value="roles">Roles ({roles.length})</TabsTrigger>
          <TabsTrigger value="permissions">
            Permissions ({permissions?.length ?? 0})
          </TabsTrigger>
          <TabsTrigger value="users">Give a user a permission</TabsTrigger>
        </TabsList>

        <TabsContent value="roles" className="space-y-4">
          <RoleForm
            permissions={permissions}
            permissionsLoading={permissionsLoading}
            selectedRole={selectedRole}
            onDone={() => setSelectedRole(undefined)}
            onSaved={() => refetchRoles()}
          />
          {rolesLoading || permissionsLoading ? (
            <p className="text-sm text-slate-500">Loading roles...</p>
          ) : (
            <RoleCards
              roles={roles}
              permissions={permissions ?? []}
              onEdit={edit}
              // An open edit form would save the old permissions back.
              onChanged={(role) =>
                setSelectedRole((current) =>
                  current?.id === role.id ? undefined : current,
                )
              }
            />
          )}
        </TabsContent>

        <TabsContent value="permissions">
          <PermissionsList
            roles={roles}
            permissions={permissions ?? []}
            isLoading={permissionsLoading}
            onCreated={() => refetchPermissions()}
          />
        </TabsContent>

        <TabsContent value="users">
          <UserPermission roles={roles} permissions={permissions ?? []} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Roles;
