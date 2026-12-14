import { Building, CheckCircle, Clock, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const StatsAllocationCards = () => {
  const stats = [
    {
      title: "Registered Customary Allocation",
      value: "0",
      icon: Building,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      change: "+12%",
      changeType: "positive",
    },
    {
      title: "Pending Customary Allocations",
      value: "0",
      icon: CheckCircle,
      color: "text-green-600",
      bgColor: "bg-green-50",
      change: "+8%",
      changeType: "positive",
    },
    // {
    //   title: "Registered Statutory Allocations",
    //   value: "0",
    //   icon: Clock,
    //   color: "text-yellow-600",
    //   bgColor: "bg-yellow-50",
    //   change: "-5%",
    //   changeType: "negative",
    // },
    // {
    //   title: "Pending Statutory Allocations",
    //   value: "0",
    //   icon: AlertCircle,
    //   color: "text-orange-600",
    //   bgColor: "bg-orange-50",
    //   change: "+15%",
    //   changeType: "positive",
    // },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-2">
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

export default StatsAllocationCards;
