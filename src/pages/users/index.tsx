import useAccess from "@/hooks/use-access";
import AssignRoleModal from "./assign-role-modal";
import UserModal from "./users-modal";
import UsersTable from "./users-table";

const UsersPage = () => {
  const { isSuperAdmin } = useAccess();
  return (
    <div>
      <UsersTable />
      {/* The roles these load are refused to anyone else. */}
      {isSuperAdmin && (
        <>
          <UserModal />
          <AssignRoleModal />
        </>
      )}
    </div>
  );
};

export default UsersPage;
