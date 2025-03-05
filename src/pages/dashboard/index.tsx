import DashboardSummaryCards from "./dashboard-summary-cards";
import MerchantShipmentStatusTable from "./merchant-shipment-table";

const Dashboard = () => {
  return (
    <div>
      <DashboardSummaryCards />
      <MerchantShipmentStatusTable />
    </div>
  );
};

export default Dashboard;
