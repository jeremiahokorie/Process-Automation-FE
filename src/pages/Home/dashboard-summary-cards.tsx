import StatsCard from "@/components/StatsCard";

export default function DashboardSummaryCards() {
  return (
    <div className="mt-5 px-3">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatsCard
          title="Registered Business"
          value="5,240"
          icon="income"
          change="+5.2%"
          changeType="up"
        />
        <StatsCard
          title="Pending Approval"
          value="2,750"
          icon="expense"
          change="-2.1%"
          changeType="down"
        />
        <StatsCard
          title="Pending Statutory Allocation"
          value="550"
          icon="income"
          change="+12.3%"
          changeType="up"
        />
      </div>
    </div>
  );
}
