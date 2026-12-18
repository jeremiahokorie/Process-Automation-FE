import useAccess from "@/hooks/use-access";
import PermitActionModal from "./permit-action-modal";
import PermitsTable from "./permits-table";

/** Every issued permit and licence: view, download, flag, suspend and revoke. */
export default function PermitsPage() {
  const { isSuperAdmin } = useAccess();
  return (
    <div className="space-y-4 p-6">
      <div>
        <h2 className="text-2xl font-semibold">Permits and licences</h2>
        <p className="text-sm text-gray-600">
          {isSuperAdmin
            ? "Every permit and licence issued on the portal. Suspend or revoke one that has been flagged for corruption or illegal activity."
            : "Every permit and licence issued on the portal. Flag one you suspect of corruption or illegal activity for a super admin to review."}
        </p>
      </div>
      <PermitsTable />
      <PermitActionModal />
    </div>
  );
}
