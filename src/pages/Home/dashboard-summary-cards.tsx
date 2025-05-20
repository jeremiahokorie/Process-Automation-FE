import { ArrowLeftRight, CheckCheck } from "lucide-react";
import SummaryCardContent from "./summary-card-contents";

export default function DashboardSummaryCards() {
  // const { data: DPRData } = useGetMerchantYearToDateDPR();
  // const { data: dashboardCounterData } = useGetDashboardCounter();

  // console.log({ dashboardCounterData });

  return (
    <div>
      <div className="my-4 grid lg:grid-cols-3 grid-cols-2 gap-4">
        <SummaryCardContent
          title="Registered Business"
          description={"N/A"}
          icon={ArrowLeftRight}
          iconColor="text-blue-500"
          iconBgColor="bg-blue-100"
        />
        <SummaryCardContent
          title="Pending Renewal"
          description={"N/A"}
          icon={ArrowLeftRight}
          iconColor="text-blue-500"
          iconBgColor="bg-blue-100"
        />
        <SummaryCardContent
          title="Pending Statutory Allocation"
          description={"N/A"}
          icon={CheckCheck}
          iconColor="text-green-500"
          iconBgColor="bg-green-100"
        />
        <SummaryCardContent
          title="Pending Grand Rent"
          description={"N/A"}
          icon={CheckCheck}
          iconColor="text-green-500"
          iconBgColor="bg-green-100"
        />
      </div>
    </div>
  );
}
