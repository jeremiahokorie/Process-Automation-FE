import { ArrowRight, Hourglass } from "lucide-react";
import { Link } from "react-router-dom";
import useGetPendingApprovalSummary from "@/api/inspection/use-get-pending-approval-summary";

/** Global admins: how many paid applications wait for a decision. */
export default function PendingApprovalsCard() {
  const { data, isError } = useGetPendingApprovalSummary();
  if (isError || !data) return null;
  const counts = [
    { label: "Waiting on an officer", value: data.waitingOnOfficer },
    { label: "Waiting on a super admin", value: data.waitingOnSuperAdmin },
  ];
  return (
    <Link
      to="/approvals/pending"
      className="mb-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:border-blue-300"
    >
      <div className="flex items-center gap-3">
        <span className="rounded-xl bg-blue-600 p-3 text-white">
          <Hourglass size={20} />
        </span>
        <div>
          <p className="text-xl font-bold text-slate-900">
            {data.total} pending approval{data.total === 1 ? "" : "s"}
          </p>
          <p className="text-sm text-slate-500">
            Paid applications not yet decided
          </p>
        </div>
      </div>
      <div className="flex items-center gap-6 text-sm">
        {counts.map(({ label, value }) => (
          <div key={label}>
            <p className="text-slate-500">{label}</p>
            <p className="text-lg font-semibold text-slate-900">{value}</p>
          </div>
        ))}
        <span className="inline-flex items-center gap-1 font-medium text-blue-600">
          Open <ArrowRight size={16} />
        </span>
      </div>
    </Link>
  );
}
