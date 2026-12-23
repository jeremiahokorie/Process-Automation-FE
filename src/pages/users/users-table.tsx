import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  ColumnDef,
  PaginationState,
  VisibilityState,
} from "@tanstack/react-table";
import { CirclePlus, SquarePen, Trash2, UserCog } from "lucide-react";
import { toast } from "sonner";
import QueryKeys from "@/api/query-keys";
import { Role } from "@/api/roles/types";
import useGetRoles from "@/api/roles/use-get-roles";
import { User } from "@/api/users/types";
import useDeleteUser from "@/api/users/use-delete-user";
import useGetUsers from "@/api/users/use-get-users";
import useRemoveRole from "@/api/users/use-remove-role";
import DeleteAlert from "@/components/ui/alert-dialog/delete-alert";
import { Button } from "@/components/ui/button";
import DataTableSSR from "@/components/ui/table/datatable-ssr";
import useGlobalProvider from "@/hooks/use-global-provider";
import useAccess from "@/hooks/use-access";
import { getErrorMessage } from "@/lib/api-error";
import { getTokenEmail } from "@/lib/auth-token";
import { refreshAccess } from "@/lib/http-client";
import useAuthStore from "@/stores/user-store";
import { EntityType } from "@/types/enum";
import RoleChips from "./role-chips";

const getName = ({ firstName, lastName, email }: User) =>
  [firstName, lastName].filter(Boolean).join(" ") || email;

const textColumn = (
  accessorKey: keyof User,
  header: string,
): ColumnDef<User> => ({
  accessorKey,
  header,
  cell: ({ row }) => <span>{String(row.original[accessorKey] || "N/A")}</span>,
});

const UsersTable = () => {
  const queryClient = useQueryClient();
  const { onModalOpen, onEdit } = useGlobalProvider();
  const { isSuperAdmin, canManageRole, canManageAccount } = useAccess();
  const { data: allRoles } = useGetRoles(isSuperAdmin);
  const ownEmail = getTokenEmail(useAuthStore((state) => state.token));
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>();
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const { pageIndex, pageSize } = pagination;

  const { data, isLoading, error, refetch } = useGetUsers({
    page: pageIndex,
    size: pageSize,
  });

  const [userToDelete, setUserToDelete] = useState<User>();
  const {
    mutate: deleteUser,
    isPending,
    error: deleteError,
    reset: resetDelete,
  } = useDeleteUser();

  const closeDelete = () => {
    setUserToDelete(undefined);
    resetDelete();
  };
  const handleDelete = () => {
    if (!userToDelete) return;
    deleteUser(userToDelete.id, {
      onSuccess: () => {
        toast.success(`${getName(userToDelete)} was deleted`);
        // Deleting the last row of the last page would leave an empty page.
        if (data?.content.length === 1 && pageIndex > 0) {
          setPagination({ pageIndex: pageIndex - 1, pageSize });
        }
        queryClient.invalidateQueries({ queryKey: [QueryKeys.GET_USERS] });
        queryClient.invalidateQueries({ queryKey: [QueryKeys.GET_ALL_USERS] });
        closeDelete();
      },
    });
  };

  const [roleToRemove, setRoleToRemove] = useState<{
    user: User;
    role: Role;
  }>();
  const {
    mutate: removeRole,
    isPending: isRemoving,
    error: removeError,
    reset: resetRemove,
  } = useRemoveRole();

  const closeRemove = () => {
    setRoleToRemove(undefined);
    resetRemove();
  };
  const handleRemove = () => {
    if (!roleToRemove) return;
    const { user, role } = roleToRemove;
    removeRole(
      { userId: user.id, roleId: role.id },
      {
        onSuccess: ({ roleName }) => {
          toast.success("Role removed", {
            description: `${user.email} now has: ${roleName}.`,
          });
          queryClient.invalidateQueries({ queryKey: [QueryKeys.GET_USERS] });
          if (user.email?.toLowerCase() === ownEmail) {
            refreshAccess().catch(() => undefined);
          }
          closeRemove();
        },
      },
    );
  };

  const columns = useMemo<ColumnDef<User>[]>(
    () => [
      {
        id: "serialNumber",
        header: "#",
        cell: ({ row }) => (
          <span className="font-bold">
            {pageIndex * pageSize + row.index + 1}
          </span>
        ),
        enableHiding: false,
      },
      textColumn("firstName", "First Name"),
      textColumn("lastName", "Last Name"),
      textColumn("email", "Email"),
      {
        accessorKey: "roleName",
        header: "Role",
        cell: ({ row }) => (
          <RoleChips
            user={row.original}
            roles={allRoles}
            isOwnAccount={row.original.email?.toLowerCase() === ownEmail}
            canManageRole={canManageRole}
            onRemove={(role) => setRoleToRemove({ user: row.original, role })}
          />
        ),
      },
      textColumn("phoneNumber", "Phone Number"),
      textColumn("address", "Address"),
      ...(isSuperAdmin
        ? [
            {
              id: "action",
              header: "",
              cell: ({ row }) => {
                const user = row.original;
                const name = getName(user);
                const isOwn = user.email?.toLowerCase() === ownEmail;
                // Only a global admin changes a super admin's or global admin's account.
                const canManage = canManageAccount(user, isOwn);
                const buttonProps = {
                  type: "button" as const,
                  variant: "ghost" as const,
                  size: "icon" as const,
                  className: "h-8 w-8 rounded-full",
                };
                return (
                  <div className="flex gap-1">
                    {canManage && (
                      <Button
                        {...buttonProps}
                        title="Edit"
                        aria-label={`Edit ${name}`}
                        onClick={() =>
                          onEdit({ data: user, entity: EntityType.USERS })
                        }
                      >
                        <SquarePen size={18} className="text-blue-600" />
                      </Button>
                    )}
                    <Button
                      {...buttonProps}
                      title="Assign role"
                      aria-label={`Assign a role to ${name}`}
                      onClick={() =>
                        onEdit({ data: user, entity: EntityType.USER_ROLE })
                      }
                    >
                      <UserCog size={18} className="text-green-700" />
                    </Button>
                    {!isOwn && canManage && (
                      <Button
                        {...buttonProps}
                        title="Delete"
                        aria-label={`Delete ${name}`}
                        onClick={() => setUserToDelete(user)}
                      >
                        <Trash2 size={18} className="text-red-600" />
                      </Button>
                    )}
                  </div>
                );
              },
            } satisfies ColumnDef<User>,
          ]
        : []),
    ],
    [
      allRoles,
      canManageAccount,
      canManageRole,
      isSuperAdmin,
      onEdit,
      ownEmail,
      pageIndex,
      pageSize,
    ],
  );

  return (
    <div>
      <section className="my-5 flex justify-between bg-gray-100">
        <h2 className="text-2xl font-semibold">Manage All Registered Users</h2>
        {isSuperAdmin && (
          <Button
            type="button"
            className="group flex items-center gap-2 active:bg-blue-200"
            onClick={() => onModalOpen(EntityType.USERS)}
            variant="outline"
            size="lg"
            label="New admin or staff"
            icon={CirclePlus}
          />
        )}
      </section>
      {error && !data ? (
        <div className="flex flex-col items-center space-y-4 py-20 text-center">
          <p role="alert" className="text-slate-500">
            {getErrorMessage(error)}
          </p>
          <Button onClick={() => refetch()}>Try again</Button>
        </div>
      ) : (
        <DataTableSSR
          data={data?.content || []}
          pageCount={data?.totalPages}
          totalRecords={data?.totalElements}
          columns={columns}
          isLoading={isLoading}
          isSearchable={false}
          pagination={pagination}
          setPagination={setPagination}
          pageSizeOptions={[5, 10, 20, 30, 50]}
          columnVisibility={columnVisibility}
          setColumnVisibility={setColumnVisibility}
        />
      )}
      <DeleteAlert
        open={!!userToDelete}
        title="Delete user"
        description={
          userToDelete
            ? `${getName(userToDelete)} (${userToDelete.email}) will lose access to the portal. This cannot be undone.`
            : ""
        }
        error={
          deleteError
            ? getErrorMessage(deleteError, "Could not delete this user.")
            : undefined
        }
        isPending={isPending}
        handleClose={closeDelete}
        handleDelete={handleDelete}
      />
      <DeleteAlert
        open={!!roleToRemove}
        title="Remove role"
        description={
          roleToRemove
            ? `${getName(roleToRemove.user)} (${roleToRemove.user.email}) will immediately lose what the ${roleToRemove.role.name} role allows.${roleToRemove.user.roles?.length === 1 ? " As this is their only role, they will become an ordinary user." : ""}`
            : ""
        }
        actionLabel="Remove role"
        error={
          removeError
            ? getErrorMessage(removeError, "Could not remove this role.")
            : undefined
        }
        isPending={isRemoving}
        handleClose={closeRemove}
        handleDelete={handleRemove}
      />
    </div>
  );
};

export default UsersTable;
