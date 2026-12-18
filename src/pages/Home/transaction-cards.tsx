import { useMemo } from "react";
import { CalendarDays, CalendarRange, Landmark } from "lucide-react";
import useGetPaymentTotals from "@/api/reporting/use-get-payment-totals";
import { nairaFormat } from "@/lib/helpers";
import { getPaymentPeriods } from "./dashboard-stats";
import StatCard from "./stat-card";

const CARDS = {
  today: {
    icon: CalendarDays,
    color: "bg-emerald-600",
    subtitle: "Successful payments since midnight",
  },
  month: {
    icon: CalendarRange,
    color: "bg-blue-600",
    subtitle: "Successful payments since the 1st",
  },
  all: {
    icon: Landmark,
    color: "bg-purple-600",
    subtitle: "All successful payments",
  },
};

/** Money received by the state, for super admins and admins with REPORT_GEN. */
export default function TransactionCards() {
  // Fixed for the visit, so the query keys stay the same.
  const periods = useMemo(() => getPaymentPeriods(new Date()), []);
  const results = useGetPaymentTotals(periods);

  return (
    <section className="mb-10" aria-labelledby="transactions-heading">
      <h2
        id="transactions-heading"
        className="text-lg font-bold text-slate-900 mb-4"
      >
        Transactions
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {periods.map((period, index) => {
          const { data, isLoading, isError } = results[index];
          return (
            <StatCard
              key={period.key}
              title={period.label}
              value={isError ? "Unavailable" : nairaFormat.format(data ?? 0)}
              isLoading={isLoading}
              to="/reports"
              {...CARDS[period.key]}
            />
          );
        })}
      </div>
    </section>
  );
}
