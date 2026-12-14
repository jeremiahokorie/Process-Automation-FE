import { format } from "date-fns";
import { useMemo, useState, useEffect } from "react";
import { toast } from "sonner";
import useGetWardActivityReports from "@/api/ward-activity/use-get-reports";
import useGetWardActivitySummary from "@/api/ward-activity/use-get-dashboard-summary";
import useGetWards from "@/api/ward-activity/use-get-wards";
import useMutateWardActivityReport from "@/api/ward-activity/use-mutate-report";
import useAuthStore from "@/stores/user-store";
import {
  WardActivityCategory,
  WardActivityStatus,
} from "@/api/ward-activity/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import FloatingSelectField from "@/components/ui/forms/floating-select-field";
import { useForm } from "react-hook-form";

const statusClasses: Record<WardActivityStatus, string> = {
  COMPLETED: "bg-green-100 text-green-800",
  ONGOING: "bg-blue-100 text-blue-800",
  NEEDS_ATTENTION: "bg-red-100 text-red-800",
};

const statusOptions = [
  { id: "ALL", name: "All Statuses" },
  ...Object.values(WardActivityStatus).map((item) => ({
    id: item,
    name: item.replace(/_/g, " "),
  })),
];

const categoryOptions = [
  { id: "ALL", name: "All Categories" },
  ...Object.values(WardActivityCategory).map((item) => ({
    id: item,
    name: item.replace(/_/g, " "),
  })),
];

export default function WardsDashboardPage() {
  const { role, wardId: userWardId } = useAuthStore();
  const [selectedWardId, setSelectedWardId] = useState("");
  const { updateReport } = useMutateWardActivityReport();
  const { data: summary = [], isLoading: isSummaryLoading } =
    useGetWardActivitySummary();
  const { data: wards = [] } = useGetWards();

  useEffect(() => {
    if (role === "USER" && userWardId) {
      setSelectedWardId(userWardId);
    }
  }, [role, userWardId]);

  const filterForm = useForm<{ status: string; category: string }>({
    defaultValues: {
      status: "",
      category: "",
    },
  });

  const status = filterForm.watch("status");
  const category = filterForm.watch("category");

  const {
    data: reports = [],
    isLoading: isReportsLoading,
    refetch,
  } = useGetWardActivityReports({
    wardId: selectedWardId || undefined,
    status: (status === "ALL" ? undefined : (status as WardActivityStatus)) || undefined,
    category: (category === "ALL" ? undefined : (category as WardActivityCategory)) || undefined,
  });

  const safeReports = Array.isArray(reports) ? reports : [];

  const wardNameMap = useMemo(() => {
    const map: Record<string, string> = {};
    wards.forEach((w) => {
      map[String(w.id)] = w.name;
    });
    return map;
  }, [wards]);

  const handleStatusUpdate = async (
    id: number,
    nextStatus: WardActivityStatus,
  ) => {
    try {
      await updateReport.mutateAsync({
        id,
        payload: { status: nextStatus },
      });
      toast.success("Report status updated");
      refetch();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Unable to update status");
    }
  };

  if (role === "Representative") {
    return null;
  }

  return (
    <div className="p-4 md:p-6 space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Ward Activity Summary</CardTitle>
        </CardHeader>
        <CardContent>
          {isSummaryLoading ? (
            <p className="text-sm text-gray-500">Loading ward summary...</p>
          ) : summary.length === 0 ? (
            <p className="text-sm text-gray-500">No summary data available.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {summary.map((item, idx) => (
                <button
                  key={`${item.wardId}-${idx}`}
                  type="button"
                  onClick={() => {
                    if (role === "USER") return;
                    setSelectedWardId(item.wardId);
                  }}
                  className={`rounded-md border p-4 text-left transition ${
                    selectedWardId === item.wardId
                      ? "border-green-600 bg-green-50"
                      : "bg-white hover:bg-gray-50"
                  }`}
                >
                  <p className="text-sm text-gray-600">{item.wardName}</p>
                  <p className="text-xl font-semibold text-gray-900">
                    {item.reportCount ?? 0}
                  </p>
                  <p className="text-xs text-red-700">
                    Needs Attention: {item.flaggedCount ?? 0}
                  </p>
                </button>
              ))}
            </div>
          )}

          {selectedWardId && role !== "USER" ? (
            <div className="mt-3">
              <Button
                type="button"
                label={`Clear Ward Filter (${wardNameMap[selectedWardId] || selectedWardId})`}
                onClick={() => setSelectedWardId("")}
                className="bg-gray-200 text-gray-800 hover:bg-gray-300"
              />
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Activity Ledger</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FloatingSelectField
              name="status"
              label="Filter by Status"
              control={filterForm.control}
              options={statusOptions}
              optionLabel="name"
              optionValue="id"
            />
            <FloatingSelectField
              name="category"
              label="Filter by Category"
              control={filterForm.control}
              options={categoryOptions}
              optionLabel="name"
              optionValue="id"
            />
          </div>

          {isReportsLoading ? (
            <p className="text-sm text-gray-500">Loading reports...</p>
          ) : safeReports.length === 0 ? (
            <p className="text-sm text-gray-500">
              No reports found for selected filters.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full border text-sm">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="p-2 border text-left">Date</th>
                    <th className="p-2 border text-left">Title</th>
                    <th className="p-2 border text-left">Description</th>
                    <th className="p-2 border text-left">Category</th>
                    <th className="p-2 border text-left">Ward</th>
                    <th className="p-2 border text-left">Submitted By</th>
                    <th className="p-2 border text-left">Status</th>
                    <th className="p-2 border text-left">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {safeReports.map((item) => (
                    <tr key={item.id}>
                      <td className="p-2 border">
                        {item.date &&
                        !Number.isNaN(new Date(item.date).getTime())
                          ? format(new Date(item.date), "dd MMM yyyy")
                          : "-"}
                      </td>
                      <td className="p-2 border">{item.title || "-"}</td>
                      <td className="p-2 border max-w-xs">
                        {item.description || "-"}
                      </td>
                      <td className="p-2 border">
                        {item.category ? item.category.replace(/_/g, " ") : "-"}
                      </td>
                      <td className="p-2 border">{item.wardName || "-"}</td>
                      <td className="p-2 border">
                        {item.submittedByName || "-"}
                      </td>
                      <td className="p-2 border">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            item.status
                              ? statusClasses[item.status] ||
                                "bg-gray-100 text-gray-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {item.status
                            ? item.status.replace(/_/g, " ")
                            : "UNKNOWN"}
                        </span>
                      </td>
                      <td className="p-2 border">
                        {item.status === WardActivityStatus.NEEDS_ATTENTION ? (
                          <Button
                            type="button"
                            label="Mark Completed"
                            isLoading={updateReport.isPending}
                            onClick={() =>
                              handleStatusUpdate(
                                item.id,
                                WardActivityStatus.COMPLETED,
                              )
                            }
                            className="bg-green-700 text-white hover:bg-green-800"
                          />
                        ) : (
                          <span className="text-xs text-gray-400">-</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
