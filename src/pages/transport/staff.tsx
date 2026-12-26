import { Truck } from "lucide-react";
import { MINISTRY, SERVICE_NAME } from "@/lib/vehicle-licence";
import LicenceSummary from "./components/licence-summary";
import LicencesTable from "./components/licences-table";

/** Everyone's vehicle licences, for staff with INSP_R and TRN_R. */
export default function VehicleLicencesStaffPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <header className="flex items-center gap-3">
        <Truck className="h-9 w-9 text-green-700" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{SERVICE_NAME}s</h1>
          <p className="text-sm text-gray-500">
            {MINISTRY}. Open a licence to read its documents and decide it. Paid
            applications are also in the inspection queue.
          </p>
        </div>
      </header>
      <LicenceSummary />
      <LicencesTable staff />
    </div>
  );
}
