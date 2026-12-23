import { FilePlus2 } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { buttonVariants } from "@/components/ui/button";
import useAccess from "@/hooks/use-access";
import NoticesTable from "./notices-table";

/** Every demand notice, for staff with DN_R or DN_W. */
export default function DemandNoticesPage() {
  const { can } = useAccess();
  const { search } = useLocation();
  return (
    <div className="space-y-4 p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">Demand notices</h2>
          <p className="text-sm text-gray-600">
            Bills to payers for one or more liabilities, from draft to
            settlement. Open a notice for its liabilities, key dates and
            history.
          </p>
        </div>
        {can("DN_W") && (
          <Link
            to="/demand-notices/new"
            className={buttonVariants({ className: "gap-2" })}
          >
            <FilePlus2 size={16} /> New notice
          </Link>
        )}
      </div>
      {/* A new link, such as from the dashboard, starts with its own filters. */}
      <NoticesTable key={search} />
    </div>
  );
}
