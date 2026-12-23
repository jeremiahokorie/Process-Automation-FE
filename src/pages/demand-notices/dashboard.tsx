import { AlertTriangle, Gavel } from "lucide-react";
import { Link } from "react-router-dom";
import useGetDemandNoticeDashboard from "@/api/demand-notices/use-get-demand-notice-dashboard";
import { Button } from "@/components/ui/button";
import useAccess from "@/hooks/use-access";
import { getErrorMessage } from "@/lib/api-error";
import { formatNaira, NOTICE_STATUSES } from "@/lib/demand-notices";
import { NoticeStatusBadge } from "./components/notice-badges";

/** Counts by status, overdue notices, decisions waiting, and money per MDA. */
export default function DemandNoticeDashboardPage() {
  const { isSuperAdmin } = useAccess();
  const { data, isLoading, error, refetch } = useGetDemandNoticeDashboard();
  const waiting = data
    ? data.pendingApprovals + data.pendingAdjustments + data.pendingObjections
    : 0;

  if (error && !data) {
    return (
      <div className="space-y-3 p-6">
        <p role="alert" className="text-red-700">
          {getErrorMessage(error, "Could not load the dashboard.")}
        </p>
        <Button variant="outline" onClick={() => refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  const totals = (data?.byMda ?? []).reduce(
    (sum, row) => ({
      billed: sum.billed + row.billed,
      reduced: sum.reduced + row.reduced,
      paid: sum.paid + row.paid,
      outstanding: sum.outstanding + row.outstanding,
    }),
    { billed: 0, reduced: 0, paid: 0, outstanding: 0 },
  );

  return (
    <div className="space-y-6 p-6">
      <div>
        <h2 className="text-2xl font-semibold">Demand notices dashboard</h2>
        <p className="text-sm text-gray-600">
          Select a count to see those notices.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          to="/demand-notices?overdue=true"
          className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 p-4 shadow-sm hover:shadow"
        >
          <span className="flex items-center gap-2 font-medium text-red-800">
            <AlertTriangle size={18} /> Overdue
          </span>
          <span className="text-3xl font-bold text-red-700">
            {isLoading ? "…" : (data?.overdue ?? 0)}
          </span>
        </Link>
        {isSuperAdmin && (
          <Link
            to="/approvals/demand-notices"
            className="flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50 p-4 shadow-sm hover:shadow"
          >
            <span className="font-medium text-amber-900">
              <span className="flex items-center gap-2">
                <Gavel size={18} /> Waiting for your decision
              </span>
              <span className="block text-xs font-normal">
                {data?.pendingApprovals ?? 0} notices ·{" "}
                {data?.pendingAdjustments ?? 0} requests ·{" "}
                {data?.pendingObjections ?? 0} objections
              </span>
            </span>
            <span className="text-3xl font-bold text-amber-800">
              {isLoading ? "…" : waiting}
            </span>
          </Link>
        )}
      </div>

      <section aria-label="Notices by status">
        <h3 className="mb-2 text-lg font-semibold">By status</h3>
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {NOTICE_STATUSES.map(({ value, label }) => (
            <Link
              key={value}
              to={`/demand-notices?status=${value}`}
              aria-label={`${label}: ${data?.countsByStatus[value] ?? 0}`}
              className="space-y-2 rounded-lg border bg-white p-4 shadow-sm hover:shadow"
            >
              <NoticeStatusBadge status={value} />
              <p className="text-3xl font-bold">
                {isLoading ? "…" : (data?.countsByStatus[value] ?? 0)}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-2">
        <h3 className="text-lg font-semibold">By MDA</h3>
        <p className="text-sm text-gray-600">
          Issued, served, part-paid and settled notices. Reduced is waivers and
          concessions. A consolidated notice counts under each of its MDAs.
        </p>
        <div className="overflow-x-auto rounded-lg border bg-white">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase text-slate-600">
              <tr>
                <th className="p-3">MDA</th>
                <th className="p-3 text-right">Notices</th>
                <th className="p-3 text-right">Billed</th>
                <th className="p-3 text-right">Reduced</th>
                <th className="p-3 text-right">Paid</th>
                <th className="p-3 text-right">Outstanding</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {(data?.byMda ?? []).map((row) => (
                <tr key={row.mdaId}>
                  <td className="p-3">
                    <Link
                      to={`/demand-notices?mdaId=${row.mdaId}`}
                      className="text-blue-700 underline"
                    >
                      {row.mdaName}
                    </Link>
                  </td>
                  <td className="p-3 text-right">{row.notices}</td>
                  <td className="p-3 text-right">{formatNaira(row.billed)}</td>
                  <td className="p-3 text-right">{formatNaira(row.reduced)}</td>
                  <td className="p-3 text-right">{formatNaira(row.paid)}</td>
                  <td className="p-3 text-right font-semibold">
                    {formatNaira(row.outstanding)}
                  </td>
                </tr>
              ))}
              {!isLoading && !data?.byMda.length && (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-slate-500">
                    No issued notices yet.
                  </td>
                </tr>
              )}
            </tbody>
            {!!data?.byMda.length && (
              <tfoot className="border-t-2 font-semibold">
                <tr>
                  <td className="p-3">Total</td>
                  <td
                    className="p-3 text-right text-slate-400"
                    title="A CDN counts under each of its MDAs, so notices are not added up"
                  >
                    —
                  </td>
                  <td className="p-3 text-right">
                    {formatNaira(totals.billed)}
                  </td>
                  <td className="p-3 text-right">
                    {formatNaira(totals.reduced)}
                  </td>
                  <td className="p-3 text-right">{formatNaira(totals.paid)}</td>
                  <td className="p-3 text-right">
                    {formatNaira(totals.outstanding)}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </section>
    </div>
  );
}
