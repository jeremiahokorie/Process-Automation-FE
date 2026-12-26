import {
  CheckCircle,
  ClipboardCheck,
  Clock,
  FileText,
  XCircle,
} from "lucide-react";
import useGetVehicleLicenceSummary from "@/api/transport/use-get-vehicle-licence-summary";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

/** Counts of the caller's own licences, or everyone's for staff. */
export default function LicenceSummary() {
  const { data, isLoading, isError } = useGetVehicleLicenceSummary();

  if (isError) {
    return (
      <p className="mb-2 text-sm text-red-600">
        The licence summary could not be loaded.
      </p>
    );
  }

  const stats = [
    {
      title: "Total",
      value: data?.total,
      icon: FileText,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "Pending",
      value: data?.pending,
      icon: Clock,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      title: "Reviewed",
      value: data?.reviewed,
      icon: ClipboardCheck,
      color: "text-violet-600",
      bg: "bg-violet-50",
    },
    {
      title: "Approved",
      value: data?.approved,
      icon: CheckCircle,
      color: "text-green-700",
      bg: "bg-green-50",
    },
    {
      title: "Rejected",
      value: data?.rejected,
      icon: XCircle,
      color: "text-red-600",
      bg: "bg-red-50",
    },
  ];

  return (
    <div className="mb-2 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
      {stats.map((stat) => (
        <Card key={stat.title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              {stat.title}
            </CardTitle>
            <div className={`rounded-lg p-2 ${stat.bg}`}>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="h-6 w-12 animate-pulse rounded bg-slate-100" />
            ) : (
              <div className="text-xl font-bold text-gray-900">
                {stat.value ?? 0}
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
