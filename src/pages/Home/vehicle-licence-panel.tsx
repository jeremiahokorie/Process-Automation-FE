import { Link } from "react-router-dom";
import { Truck } from "lucide-react";
import useGetVehicleLicenceSummary from "@/api/transport/use-get-vehicle-licence-summary";
import { MINISTRY, SERVICE_NAME } from "@/lib/vehicle-licence";

/** The citizen's vehicle licences at a glance, for those with TRN_R. */
export default function VehicleLicencePanel() {
  const { data, isLoading, isError } = useGetVehicleLicenceSummary();
  const counts = [
    ["Total", data?.total],
    ["Pending", data?.pending],
    ["Approved", data?.approved],
    ["Rejected", data?.rejected],
  ] as const;

  return (
    <section className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-sky-600 p-2.5 text-white">
            <Truck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              My vehicle licences
            </h2>
            <p className="text-xs text-slate-500">
              {SERVICE_NAME} · {MINISTRY}
            </p>
          </div>
        </div>
        <Link
          to="/vehicle-licence"
          className="text-sm font-semibold text-blue-600 hover:underline"
        >
          View licences
        </Link>
      </div>
      {isError ? (
        <p className="text-sm text-slate-500">
          Your licences could not be loaded.
        </p>
      ) : (
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {counts.map(([label, value]) => (
            <div key={label} className="rounded-xl bg-slate-50 p-3">
              <dt className="text-xs text-slate-500">{label}</dt>
              <dd className="text-2xl font-bold text-slate-900">
                {isLoading ? "…" : (value ?? 0)}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
