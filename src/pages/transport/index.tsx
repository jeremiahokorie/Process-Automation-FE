import { Link } from "react-router-dom";
import { FilePlus2, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import useAccess from "@/hooks/use-access";
import { MINISTRY, SERVICE_NAME } from "@/lib/vehicle-licence";
import LicenceSummary from "./components/licence-summary";
import LicencesTable from "./components/licences-table";

/** The citizen's own vehicle licences: apply, pay, renew and download. */
export default function MyVehicleLicencesPage() {
  const { canOpen } = useAccess();
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Truck className="h-9 w-9 text-green-700" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{SERVICE_NAME}</h1>
            <p className="text-sm text-gray-500">
              {MINISTRY}: licences for vehicles that carry passengers or goods
              for hire. Renew every year.
            </p>
          </div>
        </div>
        {canOpen("/vehicle-licence/apply") && (
          <Link to="/vehicle-licence/apply">
            <Button
              type="button"
              className="bg-green-600 text-white hover:bg-green-700"
              label="Apply for a licence"
              icon={FilePlus2}
            />
          </Link>
        )}
      </header>
      <LicenceSummary />
      <section>
        <h2 className="mb-2 text-xl font-semibold">My licences</h2>
        <LicencesTable />
      </section>
    </div>
  );
}
