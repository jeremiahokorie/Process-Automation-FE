import { format } from "date-fns";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import useGetWardActivityReports from "@/api/ward-activity/use-get-reports";
import useGetWardActivitySummary from "@/api/ward-activity/use-get-dashboard-summary";
import useGetWards from "@/api/ward-activity/use-get-wards";
import useMutateWardActivityReport from "@/api/ward-activity/use-mutate-report";
import useGetLgaWards from "@/api/lga/use-get-lga-wards";
import useGetLocalGovernments from "@/api/lga/use-get-local-governments";
import useAuthStore from "@/stores/user-store";
import { getWardFilter, getWardScope } from "./ward-scope";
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

const PAGE_SIZE = 20;

export default function WardsDashboardPage() {
  const roles = useAuthStore((state) => state.roles);
  const ownWardId = useAuthStore((state) => state.wardId);
  const ownWardName = useAuthStore((state) => state.wardName);
  const scope = getWardScope(roles, ownWardId);
  const seesAllWards = scope.kind === "all";

  const [selectedWardId, setSelectedWardId] = useState("");
  const [page, setPage] = useState(0);
  const { updateReport } = useMutateWardActivityReport();
  const { data: allSummary = [], isLoading: isSummaryLoading } =
    useGetWardActivitySummary();
  const { data: wards = [] } = useGetWards();

  const filterForm = useForm<{
    status: string;
    category: string;
    localGovernmentId: string;
  }>({
    defaultValues: { status: "", category: "", localGovernmentId: "" },
  });

  const status = filterForm.watch("status");
  const category = filterForm.watch("category");
  const localGovernmentId = filterForm.watch("localGovernmentId");
  const { data: lgas = [] } = useGetLocalGovernments();
  const { data: lgaWards = [] } = useGetLgaWards(
    seesAllWards && localGovernmentId !== "ALL" ? localGovernmentId : undefined,
  );

  // A new local government's wards do not include the chosen one.
  useEffect(() => setSelectedWardId(""), [localGovernmentId]);
  const wardId = getWardFilter(scope, selectedWardId);
  useEffect(() => setPage(0), [wardId, status, category]);

  const {
    data,
    isLoading: isReportsLoading,
    isFetching,
    refetch,
  } = useGetWardActivityReports(
    {
      wardId,
      status:
        (status === "ALL" ? undefined : (status as WardActivityStatus)) ||
        undefined,
      category:
        (category === "ALL" ? undefined : (category as WardActivityCategory)) ||
        undefined,
      page,
      size: PAGE_SIZE,
    },
    scope.kind !== "unlinked",
  );
  const safeReports = data?.content ?? [];
  const totalPages = Math.max(data?.totalPages ?? 1, 1);

  const summary = useMemo(() => {
    if (scope.kind === "ward") {
      return allSummary.filter((item) => item.wardId === scope.wardId);
    }
    if (!localGovernmentId || localGovernmentId === "ALL") return allSummary;
    const inLga = new Set(lgaWards.map((ward: any) => String(ward.id)));
    return allSummary.filter((item) => inLga.has(item.wardId));
  }, [allSummary, scope, localGovernmentId, lgaWards]);

  const wardNameMap = useMemo(() => {
    const map: Record<string, string> = {};
    [...wards, ...lgaWards].forEach((w: any) => {
      map[String(w.id)] = w.name;
    });
    return map;
  }, [wards, lgaWards]);

  const wardOptions = [
    { id: "", name: "All wards" },
    ...lgaWards.map((ward: any) => ({ id: String(ward.id), name: ward.name })),
  ];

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

  if (scope.kind === "unlinked") {
    return (
      <div className="p-4 md:p-6">
        <Card>
          <CardContent className="p-6 text-sm text-gray-600">
            Your account is not linked to a ward, so there is no activity to
            show. Ask a super admin to set your ward.
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Ward Activity Summary</CardTitle>
          <p className="text-sm text-gray-500">
            {seesAllWards
              ? "Every ward in every local government."
              : `Your ward only: ${ownWardName || wardNameMap[ownWardId] || ownWardId}.`}
          </p>
        </CardHeader>
        <CardContent>
          {isSummaryLoading ? (
            <p className="text-sm text-gray-500">Loading ward summary...</p>
          ) : summary.length === 0 ? (
            <p className="text-sm text-gray-500">
              No activity has been reported yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {summary.map((item, idx) => (
                <button
                  key={`${item.wardId}-${idx}`}
                  type="button"
                  disabled={!seesAllWards}
                  onClick={() => setSelectedWardId(item.wardId)}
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

          {seesAllWards && selectedWardId ? (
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:grid-cols-4">
            {seesAllWards && (
              <>
                <FloatingSelectField
                  name="localGovernmentId"
                  label="Local Government"
                  control={filterForm.control}
                  options={[
                    { id: "ALL", name: "All local governments" },
                    ...lgas.map((lga: any) => ({ id: lga.id, name: lga.name })),
                  ]}
                  optionLabel="name"
                  optionValue="id"
                />
                <div>
                  <label className="mb-1 block text-sm" htmlFor="ward-filter">
                    Ward
                  </label>
                  <select
                    id="ward-filter"
                    className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                    value={selectedWardId}
                    disabled={!localGovernmentId || localGovernmentId === "ALL"}
                    onChange={(e) => setSelectedWardId(e.target.value)}
                  >
                    {selectedWardId &&
                      !wardOptions.some(({ id }) => id === selectedWardId) && (
                        <option value={selectedWardId}>
                          {wardNameMap[selectedWardId] || selectedWardId}
                        </option>
                      )}
                    {wardOptions.map(({ id, name }) => (
                      <option key={id} value={id}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}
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
              {status || category || wardId
                ? "No reports match these filters."
                : "No ward activity has been reported yet."}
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
          {safeReports.length > 0 && (
            <div className="flex items-center justify-between text-sm text-gray-600">
              <span>
                {data?.totalElements} report
                {data?.totalElements === 1 ? "" : "s"}. Page {page + 1} of{" "}
                {totalPages}
              </span>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  label="Previous"
                  disabled={page === 0 || isFetching}
                  onClick={() => setPage(page - 1)}
                />
                <Button
                  type="button"
                  variant="outline"
                  label="Next"
                  disabled={page + 1 >= totalPages || isFetching}
                  onClick={() => setPage(page + 1)}
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
