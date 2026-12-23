import { ColumnDef, PaginationState } from "@tanstack/react-table";
import { useState } from "react";
import { Link } from "react-router-dom";
import type { NoticeSummary } from "@/api/demand-notices/types";
import useGetMyDemandNotices from "@/api/demand-notices/use-get-my-demand-notices";
import { Button } from "@/components/ui/button";
import DataTableSSR from "@/components/ui/table/datatable-ssr";
import { getErrorMessage } from "@/lib/api-error";
import { formatNaira } from "@/lib/demand-notices";
import { cn } from "@/lib/utils";
import { formatDay } from "./components/format";
import {
  MdaChips,
  NoticeStatusBadge,
  OverdueTag,
  StageTag,
} from "./components/notice-badges";

const columns: ColumnDef<NoticeSummary>[] = [
  {
    header: "Notice",
    id: "number",
    cell: ({ row }) => (
      <Link
        to={`/my-demand-notices/${encodeURIComponent(row.original.noticeNumber ?? "")}`}
        className="whitespace-nowrap font-mono font-semibold text-blue-700 underline"
      >
        {row.original.noticeNumber}
      </Link>
    ),
  },
  {
    header: "From",
    id: "mdas",
    cell: ({ row }) => <MdaChips names={row.original.mdaNames} />,
  },
  {
    header: "Total",
    id: "total",
    cell: ({ row }) => formatNaira(row.original.total),
  },
  {
    header: "Outstanding",
    id: "balance",
    cell: ({ row }) => (
      <span className="font-semibold">{formatNaira(row.original.balance)}</span>
    ),
  },
  {
    header: "Status",
    id: "status",
    cell: ({ row }) => (
      <div className="flex flex-col items-start gap-1">
        <NoticeStatusBadge status={row.original.status} />
        <OverdueTag overdue={row.original.overdue} />
        <StageTag stage={row.original.enforcementStage} />
      </div>
    ),
  },
  {
    header: "Pay by",
    id: "dueDate",
    cell: ({ row }) => (
      <span
        className={cn(row.original.overdue && "font-semibold text-red-600")}
      >
        {row.original.dueDate ? formatDay(row.original.dueDate) : "When served"}
      </span>
    ),
  },
];

/** The signed-in payer's demand notices. */
export default function MyDemandNoticesPage() {
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const { data, isLoading, error, refetch } = useGetMyDemandNotices({
    page: pagination.pageIndex,
    size: pagination.pageSize,
  });
  return (
    <div className="space-y-4 p-6">
      <div>
        <h2 className="text-2xl font-semibold">My demand notices</h2>
        <p className="text-sm text-gray-600">
          Bills issued to you by the state. Open one to see what it is for, the
          law that imposes it, pay it, or object to it.
        </p>
      </div>
      {error && !data ? (
        <div className="space-y-3">
          <p role="alert" className="text-red-700">
            {getErrorMessage(error)}
          </p>
          <Button variant="outline" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      ) : !isLoading && data?.totalElements === 0 ? (
        <p className="rounded-md border bg-white p-6 text-center text-slate-500">
          You have no demand notices.
        </p>
      ) : (
        <DataTableSSR
          columns={columns}
          data={data?.content ?? []}
          pagination={pagination}
          setPagination={setPagination}
          pageCount={data?.totalPages ?? 0}
          totalRecords={data?.totalElements ?? 0}
          pageSizeOptions={[10, 20, 50]}
          isLoading={isLoading}
          isSearchable={false}
        />
      )}
    </div>
  );
}
