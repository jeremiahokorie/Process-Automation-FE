import {
  ArrowLeftRight,
  CheckCheck,
  CircleDotDashed,
  CircleX,
} from "lucide-react";
import SummaryCardContent from "./summary-card-contents";
import useGetMerchantYearToDateDPR from "@/api/dashboard/use-get-year-to-date";

export default function DashboardSummaryCards() {
  const { data: DPRData } = useGetMerchantYearToDateDPR();

  return (
    <div>
      <div className="my-4 grid lg:grid-cols-5 grid-cols-2 gap-4">
        <SummaryCardContent
          title="Current Balance"
          description="0"
          icon={ArrowLeftRight}
          iconColor="text-blue-500"
          iconBgColor="bg-blue-100"
        />
        <SummaryCardContent
          title="Available Balance"
          description="0"
          icon={ArrowLeftRight}
          iconColor="text-blue-500"
          iconBgColor="bg-blue-100"
        />
        <SummaryCardContent
          title="Wallet Usage"
          description="0"
          icon={CheckCheck}
          iconColor="text-green-500"
          iconBgColor="bg-green-100"
        />
        <SummaryCardContent
          title="DisputedM"
          description="0"
          icon={CircleDotDashed}
          iconColor="text-yellow-500"
          iconBgColor="bg-yellow-100"
        />
        <SummaryCardContent
          title="ReturnedT"
          description="0"
          icon={CircleX}
          iconColor="text-red-500"
          iconBgColor="bg-red-100"
        />
        {/* </div>
      <div className="my-4 grid lg:grid-cols-5 grid-cols-2 gap-4"> */}
        <SummaryCardContent
          title="Category Label Int"
          description={DPRData?.categoryLabelInt || "N/A"}
          icon={ArrowLeftRight}
          iconColor="text-blue-500"
          iconBgColor="bg-blue-100"
        />
        <SummaryCardContent
          title="Pickup Count"
          description={DPRData?.pickupCount || "N/A"}
          icon={CheckCheck}
          iconColor="text-green-500"
          iconBgColor="bg-green-100"
        />
        <SummaryCardContent
          title="Delivery Count"
          description={DPRData?.deliveryCount || "N/A"}
          icon={CircleDotDashed}
          iconColor="text-yellow-500"
          iconBgColor="bg-yellow-100"
        />
        <SummaryCardContent
          title="Category Year"
          description={DPRData?.categoryYear || "N/A"}
          icon={CircleX}
          iconColor="text-red-500"
          iconBgColor="bg-red-100"
        />
        <SummaryCardContent
          title="Category Label Txt"
          description={DPRData?.categoryLabelTxt || "N/A"}
          icon={ArrowLeftRight}
          iconColor="text-blue-500"
          iconBgColor="bg-blue-100"
        />
      </div>
    </div>
  );
}
