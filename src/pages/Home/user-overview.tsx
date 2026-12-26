import { Link } from "react-router-dom";
import { format } from "date-fns";
import {
  AlertCircle,
  CheckCircle,
  Clock,
  CreditCard,
  FileText,
  XCircle,
} from "lucide-react";
import { useGetTrackingSummary } from "@/api/tracking/use-get-tracking-summary";
import { useGetMyApplications } from "@/api/tracking/use-get-my-applications";
import { ApplicationTracking } from "@/api/tracking/types";
import useGetMyPayments from "@/api/payment/use-get-my-payments";
import StatusBadge from "@/components/status-badge";
import PaymentStatusBadge from "@/components/payment/payment-status-badge";
import { nairaFormat } from "@/lib/helpers";
import { summariseMyApplications } from "./dashboard-stats";
import StatCard from "./stat-card";
import VehicleLicencePanel from "./vehicle-licence-panel";
import useAccess from "@/hooks/use-access";

const formatDate = (value?: string | null) =>
  value ? format(new Date(value), "d MMM yyyy") : "";

const Panel = ({
  title,
  link,
  children,
}: {
  title: string;
  link: { to: string; label: string };
  children: React.ReactNode;
}) => (
  <section className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6">
    <div className="flex items-center justify-between mb-4">
      <h2 className="text-lg font-bold text-slate-900">{title}</h2>
      <Link
        to={link.to}
        className="text-sm font-semibold text-blue-600 hover:underline"
      >
        {link.label}
      </Link>
    </div>
    {children}
  </section>
);

const Placeholder = ({ children }: { children: React.ReactNode }) => (
  <p className="py-6 text-center text-sm text-slate-500">{children}</p>
);

const Rows = () => (
  <div className="space-y-3">
    {[0, 1, 2].map((row) => (
      <div key={row} className="h-12 rounded-xl bg-slate-100 animate-pulse" />
    ))}
  </div>
);

/** The signed-in user's own applications and payments. */
export default function UserOverview() {
  const { can } = useAccess();
  const summary = useGetTrackingSummary();
  const applications = useGetMyApplications({ page: 0, size: 5 });
  const payments = useGetMyPayments({ page: 0, size: 3 });

  const totals = summariseMyApplications(summary.data);
  const actionRequired = summary.data?.actionRequiredCount ?? 0;
  const recent: ApplicationTracking[] = applications.data?.content ?? [];
  const recentPayments = payments.data?.content ?? [];
  const summaryValue = (value: number) => (summary.isError ? "–" : value);

  return (
    <div className="space-y-8">
      <section aria-labelledby="my-applications-heading">
        <h2
          id="my-applications-heading"
          className="text-lg font-bold text-slate-900 mb-4"
        >
          My applications
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
          <StatCard
            title="Total applications"
            value={summaryValue(totals.total)}
            icon={FileText}
            color="bg-blue-500"
            isLoading={summary.isLoading}
            to="/tracking"
          />
          <StatCard
            title="Pending applications"
            value={summaryValue(totals.pending)}
            icon={Clock}
            color="bg-orange-500"
            subtitle="Submitted, in review or awaiting you"
            isLoading={summary.isLoading}
            to="/tracking"
          />
          <StatCard
            title="Approved applications"
            value={summaryValue(totals.approved)}
            icon={CheckCircle}
            color="bg-emerald-500"
            isLoading={summary.isLoading}
            to="/tracking"
          />
          <StatCard
            title="Rejected applications"
            value={summaryValue(totals.rejected)}
            icon={XCircle}
            color="bg-slate-500"
            isLoading={summary.isLoading}
            to="/tracking"
          />
        </div>
        {summary.isError && (
          <p className="mt-3 text-sm text-red-600">
            Your application summary could not be loaded.
          </p>
        )}
        {actionRequired > 0 && (
          <Link
            to="/tracking"
            className="mt-4 flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-800 hover:bg-amber-100"
          >
            <AlertCircle className="w-5 h-5 shrink-0" />
            {actionRequired === 1
              ? "1 application needs your action."
              : `${actionRequired} applications need your action.`}
          </Link>
        )}
      </section>

      {can("TRN_R") && <VehicleLicencePanel />}

      <Panel
        title="Recent applications"
        link={{ to: "/tracking", label: "View all" }}
      >
        {applications.isLoading ? (
          <Rows />
        ) : applications.isError ? (
          <Placeholder>Your applications could not be loaded.</Placeholder>
        ) : recent.length === 0 ? (
          <Placeholder>
            You have not applied for anything yet.{" "}
            <Link
              to="/government-services"
              className="font-semibold text-blue-600 hover:underline"
            >
              Apply for a service
            </Link>
          </Placeholder>
        ) : (
          <ul className="divide-y divide-slate-100">
            {recent.map((app) => (
              <li key={app.trackingReference}>
                <Link
                  to={`/tracking/${app.trackingReference}`}
                  className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between hover:bg-slate-50 rounded-xl px-2"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 truncate">
                      {app.serviceName}
                    </p>
                    <p className="text-xs text-slate-500">
                      {app.trackingReference} · {app.mdaName} ·{" "}
                      {formatDate(app.submittedAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <PaymentStatusBadge status={app.paymentStatus} />
                    <StatusBadge status={app.status} />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel
        title="Recent payments"
        link={{ to: "/payments", label: "Payment history" }}
      >
        {payments.isLoading ? (
          <Rows />
        ) : payments.isError ? (
          <Placeholder>Your payments could not be loaded.</Placeholder>
        ) : recentPayments.length === 0 ? (
          <Placeholder>You have not made any payments yet.</Placeholder>
        ) : (
          <ul className="divide-y divide-slate-100">
            {recentPayments.map((payment) => (
              <li
                key={payment.reference}
                className="flex items-center justify-between gap-3 py-3 px-2"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="p-2 rounded-xl bg-slate-100 text-slate-600">
                    <CreditCard className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 truncate">
                      {payment.serviceName}
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatDate(payment.paidAt ?? payment.createdAt)}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="font-bold text-slate-900">
                    {nairaFormat.format(payment.amount)}
                  </span>
                  <PaymentStatusBadge status={payment.status} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
