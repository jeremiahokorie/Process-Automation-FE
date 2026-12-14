import { Building, CheckCircle, Clock, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import useGetBusinessSummary from "@/api/business/use-get-business-summary";
import { BsPass } from "react-icons/bs";

const StatsCards = () => {
  const { data } = useGetBusinessSummary();

  if (!data || data.totalRegisteredBusiness === 0) {
    return (
      <div className="flex items-center justify-center p-6 bg-gray-50 rounded-lg border border-dashed border-gray-300 mb-2">
        <p className="text-gray-500 italic">No registered businesses found.</p>
      </div>
    );
  }

  const stats = [
    {

      title: "My Registered Businesses",
      value: data?.totalRegisteredBusiness ?? 0,
      icon: Building,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      title: "Total Approved",
      value: data?.totalApproved ?? 0,
      icon: CheckCircle,
      color: "text-green-900",
      bgColor: "bg-green-50",
    },
    {
      title: "Total Pending",
      value: data?.totalPending ?? 0,
      icon: Clock,
      color: "text-yellow-600",
      bgColor: "bg-yellow-50",
    },
    {
      title: "Total Rejected",
      value: data?.totalRejected ?? 0,
      icon: AlertCircle,
      color: "text-orange-600",
      bgColor: "bg-orange-50",
    },
    {
      title: "Total Reviewed",
      value: data?.totalReviewed ?? 0,
      icon: BsPass,
      color: "text-green-400",
      bgColor: "bg-green-50",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-2">
      {stats.map((stat, index) => (
        <Card key={index} className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              {stat.title}
            </CardTitle>
            <div className={`p-2 rounded-lg ${stat.bgColor}`}>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-base font-bold text-gray-900">
              {stat.value}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default StatsCards;
