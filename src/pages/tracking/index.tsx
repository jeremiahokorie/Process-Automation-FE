import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Filter,
  ArrowRight,
  AlertCircle,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useGetMyApplications } from "@/api/tracking/use-get-my-applications";
import { useGetTrackingSummary } from "@/api/tracking/use-get-tracking-summary";
import { cn } from "@/lib/utils";
import PaymentStatusBadge from "@/components/payment/payment-status-badge";
import PermitActions from "@/components/tracking/permit-actions";
import UnpaidActions from "@/components/payment/unpaid-actions";
import DescriptionText from "@/components/declaration/description-text";
import StatusBadge from "@/components/status-badge";
import { ApplicationProgressBar } from "@/components/tracking/application-progress";
import { applicationProgress } from "@/lib/application-progress";

const STATUS_FILTERS = [
  { id: "ALL", label: "All" },
  { id: "ACTION_REQUIRED", label: "Action Required" },
  { id: "PENDING", label: "Pending" },
  { id: "IN_REVIEW", label: "In Review" },
  { id: "APPROVED", label: "Approved" },
  { id: "REJECTED", label: "Rejected" },
];

const TrackingPage = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [mdaFilter, setMdaFilter] = useState("all");
  const [serviceFilter, setServiceFilter] = useState("all");
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({});

  const { data: summary } = useGetTrackingSummary();
  const {
    data: appsData,
    isLoading: appsLoading,
    isError,
  } = useGetMyApplications({
    search,
    status: statusFilter === "ALL" ? undefined : statusFilter,
    mda: mdaFilter === "all" ? undefined : mdaFilter,
    service: serviceFilter === "all" ? undefined : serviceFilter,
    startDate: dateRange.from?.toISOString(),
    endDate: dateRange.to?.toISOString(),
  });

  const applications = appsData?.content || [];

  // A failed refetch must not hide the list that is already on screen.
  if (isError && !appsData) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4 text-center">
        <AlertCircle size={48} className="text-red-500" />
        <h2 className="text-2xl font-bold">Unable to load applications</h2>
        <p className="text-slate-500">
          An error occurred while fetching your data.
        </p>
        <Button onClick={() => window.location.reload()}>Retry</Button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto w-full space-y-8 p-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">My Applications</h1>
          <p className="text-slate-500">
            Track and manage your government service applications
          </p>
        </div>
      </div>

      {/* Summary Stats */}
      {/* <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Total" value={summary?.total || 0} color="blue" />
        <StatCard
          label="Action Required"
          value={summary?.actionRequired || 0}
          color="red"
          highlight
        />
        <StatCard label="Approved" value={summary?.approved || 0} color="green" />
        <StatCard label="Pending" value={summary?.pending || 0} color="slate" />
      </div> */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Total" value={summary?.total ?? 0} color="blue" />

        <StatCard
          label="Action Required"
          value={summary?.actionRequiredCount ?? 0}
          color="red"
          highlight
        />

        <StatCard
          label="Approved"
          value={summary?.statusCounts?.APPROVED ?? 0}
          color="green"
        />

        <StatCard
          label="Pending"
          value={summary?.statusCounts?.PENDING ?? 0}
          color="slate"
        />
      </div>

      {/* Filters Section */}
      <div className="flex flex-col gap-6 bg-white p-6 rounded-2xl border shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              size={18}
            />
            <Input
              placeholder="Search by reference, service, MDA..."
              className="pl-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {STATUS_FILTERS.map((filter) => (
              <Button
                key={filter.id}
                variant={statusFilter === filter.id ? "default" : "outline"}
                size="sm"
                onClick={() => setStatusFilter(filter.id)}
                className="rounded-full"
              >
                {filter.label}
              </Button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 border-t pt-6">
          <span className="text-sm font-medium text-slate-500">
            Advanced Filters:
          </span>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2">
                <Filter size={16} />
                Filters
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase text-slate-500">
                  MDA
                </label>
                <Select value={mdaFilter} onValueChange={setMdaFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All MDAs" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All MDAs</SelectItem>
                    <SelectItem value="mpp">
                      Ministry of Physical Planning
                    </SelectItem>
                    <SelectItem value="mfa">Ministry of Finance</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase text-slate-500">
                  Service
                </label>
                <Select value={serviceFilter} onValueChange={setServiceFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Services" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Services</SelectItem>
                    <SelectItem value="permit">Building Permit</SelectItem>
                    <SelectItem value="id">Wap ID</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase text-slate-500">
                  Date Range
                </label>
                <div className="flex gap-2">
                  <Input
                    type="date"
                    placeholder="From"
                    onChange={(e) =>
                      setDateRange((prev) => ({
                        ...prev,
                        from: new Date(e.target.value),
                      }))
                    }
                  />
                  <Input
                    type="date"
                    placeholder="To"
                    onChange={(e) =>
                      setDateRange((prev) => ({
                        ...prev,
                        to: new Date(e.target.value),
                      }))
                    }
                  />
                </div>
              </div>

              <Button
                variant="ghost"
                className="w-full text-xs"
                onClick={() => {
                  setMdaFilter("all");
                  setServiceFilter("all");
                  setDateRange({});
                }}
              >
                Clear Advanced Filters
              </Button>
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {/* Application List */}
      <div className="space-y-6">
        {appsLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : applications.length === 0 ? (
          <EmptyState
            isFilterActive={
              statusFilter !== "ALL" || search !== "" || mdaFilter !== "all"
            }
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-1 gap-6">
            <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
              <div className="hidden md:grid grid-cols-7 gap-4 bg-slate-50 p-4 border-b text-xs font-bold text-slate-500 uppercase tracking-wider">
                <div className="col-span-1">Reference</div>
                <div className="col-span-1">Service</div>
                <div className="col-span-1">MDA</div>
                <div className="col-span-1">Date</div>
                <div className="col-span-1 text-center">Status</div>
                <div className="col-span-1 text-center">Payment</div>
                <div className="col-span-1 text-right">Action</div>
              </div>
              <div className="divide-y">
                {applications.map((app: any) => (
                  <div
                    key={app.trackingReference}
                    className="p-4 grid grid-cols-1 md:grid-cols-7 gap-4 items-center hover:bg-slate-50 transition-colors"
                  >
                    <div className="col-span-1 font-mono font-bold text-blue-600">
                      {app.trackingReference}
                    </div>
                    <div className="col-span-1 min-w-0 text-sm font-medium text-slate-900">
                      {app.serviceName}
                      <DescriptionText
                        value={app.description}
                        truncate
                        className="mt-0.5 block text-xs font-normal"
                      />
                    </div>
                    <div className="col-span-1 text-sm text-slate-500">
                      {app.mdaName}
                    </div>
                    <div className="col-span-1 text-sm text-slate-500">
                      {app.updatedAt}
                    </div>
                    <div className="col-span-1 flex flex-col items-center gap-1.5">
                      <StatusBadge status={app.status} />
                      <div className="w-full max-w-[9rem]">
                        <ApplicationProgressBar
                          progress={applicationProgress(app)}
                        />
                      </div>
                    </div>
                    <div className="col-span-1 flex justify-center">
                      <PaymentStatusBadge status={app.paymentStatus} />
                    </div>
                    <div className="col-span-1 flex flex-wrap items-center justify-end gap-2">
                      {app.paymentStatus === "UNPAID" && (
                        <UnpaidActions
                          trackingReference={app.trackingReference}
                        />
                      )}
                      <PermitActions application={app} />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          navigate(`/tracking/${app.trackingReference}`)
                        }
                        className="gap-2"
                      >
                        Track
                        <ArrowRight size={14} />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const StatCard = ({
  label,
  value,
  color,
  highlight = false,
}: {
  label: string;
  value: number;
  color: string;
  highlight?: boolean;
}) => {
  const colors: any = {
    blue: "bg-blue-50 text-blue-600 border-blue-100",
    red: "bg-red-50 text-red-600 border-red-100",
    green: "bg-green-50 text-green-600 border-green-100",
    slate: "bg-slate-50 text-slate-600 border-slate-100",
  };
  return (
    <Card
      className={cn(
        "border-2",
        highlight && "border-red-500 ring-2 ring-red-500 ring-offset-2",
        colors[color],
      )}
    >
      <CardContent className="p-4 flex flex-col items-center justify-center text-center">
        <span className="text-xs font-bold uppercase tracking-wider opacity-80">
          {label}
        </span>
        <span className="text-2xl font-black">{value}</span>
      </CardContent>
    </Card>
  );
};

const EmptyState = ({ isFilterActive }: { isFilterActive: boolean }) => (
  <div className="flex flex-col items-center justify-center py-20 space-y-4 text-center">
    <FileText size={48} className="text-slate-300" />
    <h3 className="text-xl font-bold text-slate-900">
      {isFilterActive
        ? "No applications match the selected filters"
        : "You haven't submitted any applications yet"}
    </h3>
    <p className="text-slate-500">
      {isFilterActive
        ? "Try adjusting your filters to find what you're looking for"
        : "Explore our government services to get started with an application"}
    </p>
    <Button
      variant="outline"
      onClick={() => window.location.reload()}
      className={cn(
        "mt-4",
        isFilterActive
          ? "bg-white text-slate-600"
          : "bg-blue-50 text-blue-600 hover:bg-blue-100",
      )}
    >
      {isFilterActive ? "Clear Filters" : "Explore Government Services"}
    </Button>
  </div>
);

const SkeletonCard = () => (
  <div className="bg-white p-6 rounded-2xl border animate-pulse space-y-4">
    <div className="h-4 w-1/3 bg-slate-200 rounded" />
    <div className="h-4 w-1/2 bg-slate-200 rounded" />
    <div className="h-4 w-1/4 bg-slate-200 rounded" />
  </div>
);

export default TrackingPage;
