import { ColumnDef } from "@tanstack/react-table";
import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import type {
  NoticeStatus,
  NoticeSummary,
  NoticeType,
} from "@/api/demand-notices/types";
import useGetDemandNotices from "@/api/demand-notices/use-get-demand-notices";
import { Button } from "@/components/ui/button";
import DataTableSSR from "@/components/ui/table/datatable-ssr";
import StatusFilter from "@/components/ui/table/status-filter";
import useTableFilters from "@/hooks/use-table-filters";
import { getErrorMessage } from "@/lib/api-error";
import { ALL, SearchField } from "@/lib/client-filter";
import {
  formatNaira,
  noticeLabel,
  NOTICE_STATUSES,
  NOTICE_TYPES,
} from "@/lib/demand-notices";
import { cn } from "@/lib/utils";
import { formatDay } from "./components/format";
import {
  MdaChips,
  NoticeStatusBadge,
  OverdueTag,
  StageTag,
  TypeTag,
} from "./components/notice-badges";
import useMdaOptions from "./use-mda-options";

// The API filters and searches, so nothing is matched in the browser.
const NO_FIELDS: SearchField<NoticeSummary>[] = [];
const NO_FILTERS = {};
const OVERDUE_FILTER = [{ value: "true", label: "Overdue only" }];

interface IProps {
  /** Fixed filters, as on the approvals page. Hides the toolbar. */
  fixedStatus?: NoticeStatus;
  /** Extra cells at the end of each row, such as decision buttons. */
  extraColumns?: ColumnDef<NoticeSummary>[];
}

/** Demand notices with filters for status, type, MDA and overdue, and search. */
export default function NoticesTable({ fixedStatus, extraColumns }: IProps) {
  const [params] = useSearchParams();
  const filters = useTableFilters<NoticeSummary>({
    fields: NO_FIELDS,
    filterStatusLocally: false,
    filterBy: NO_FILTERS,
    initialStatus: params.get("status") ?? ALL,
    initialSearch: params.get("search") ?? "",
    initialFilters: {
      overdue: params.get("overdue") === "true" ? "true" : ALL,
      type: params.get("type") ?? ALL,
      mdaId: params.get("mdaId") ?? ALL,
    },
  });
  const { pageIndex, pageSize, filter, setFilter } = filters;
  const type = filter("type");
  const mdaId = filter("mdaId");
  const overdue = filter("overdue");
  const { options: mdaOptions } = useMdaOptions();

  const { data, isLoading, isFetching, error, refetch } = useGetDemandNotices({
    page: pageIndex,
    size: pageSize,
    status: (fixedStatus ?? filters.apiStatus) as NoticeStatus | undefined,
    type: type === ALL ? undefined : (type as NoticeType),
    mdaId: mdaId === ALL ? undefined : Number(mdaId),
    overdue: overdue === "true" ? true : undefined,
    search: filters.search.trim() || undefined,
  });

  const columns: ColumnDef<NoticeSummary>[] = useMemo(
    () => [
      {
        header: "Number",
        id: "number",
        cell: ({ row }) => (
          <div className="space-y-1">
            <Link
              to={`/demand-notices/${row.original.id}`}
              className="whitespace-nowrap font-mono text-sm font-semibold text-blue-700 underline"
            >
              {noticeLabel(row.original)}
            </Link>
            <div className="flex flex-wrap gap-1">
              <TypeTag type={row.original.type} />
              {row.original.revisionNumber > 0 && (
                <span className="text-xs text-slate-500">
                  Revision {row.original.revisionNumber}
                </span>
              )}
            </div>
          </div>
        ),
      },
      {
        header: "Payer",
        id: "payer",
        cell: ({ row }) => (
          <div>
            <p className="font-medium">{row.original.payerName}</p>
            {row.original.payerEmail && (
              <p className="text-xs text-gray-500">{row.original.payerEmail}</p>
            )}
          </div>
        ),
      },
      {
        header: "MDAs",
        id: "mdas",
        cell: ({ row }) => <MdaChips names={row.original.mdaNames} />,
      },
      {
        header: "Total",
        id: "total",
        cell: ({ row }) => (
          <span className="whitespace-nowrap">
            {formatNaira(row.original.total)}
          </span>
        ),
      },
      {
        header: "Balance",
        id: "balance",
        cell: ({ row }) => (
          <span className="whitespace-nowrap font-semibold">
            {formatNaira(row.original.balance)}
          </span>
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
        header: "Due date",
        id: "dueDate",
        cell: ({ row }) => (
          <span
            className={cn(
              "whitespace-nowrap",
              row.original.overdue && "font-semibold text-red-600",
            )}
          >
            {row.original.dueDate
              ? formatDay(row.original.dueDate)
              : row.original.issuedAt
                ? "On service"
                : "—"}
          </span>
        ),
      },
      ...(extraColumns ?? []),
    ],
    [extraColumns],
  );

  if (error && !data) {
    return (
      <div className="space-y-3 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        <p role="alert">
          {getErrorMessage(error, "Could not load the demand notices.")}
        </p>
        <Button size="sm" variant="outline" onClick={() => refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  return (
    <DataTableSSR
      columns={columns}
      data={data?.content ?? []}
      pagination={filters.pagination}
      setPagination={filters.setPagination}
      pageCount={data?.totalPages ?? 0}
      totalRecords={data?.totalElements ?? 0}
      pageSizeOptions={[10, 20, 50]}
      isLoading={isLoading || (isFetching && !data)}
      isSearchable={!fixedStatus}
      initialSearch={filters.search}
      setSearchText={filters.setSearch}
      searchPlaceholder="Search number, payer, email or ABSIN"
      toolbar={
        fixedStatus ? undefined : (
          <div className="flex flex-wrap gap-2">
            <StatusFilter
              value={filters.status}
              onChange={filters.setStatus}
              options={NOTICE_STATUSES}
            />
            <StatusFilter
              value={type}
              onChange={(value) => setFilter("type", value)}
              options={NOTICE_TYPES}
              label="Filter by type"
              allLabel="All types"
            />
            <StatusFilter
              value={mdaId}
              onChange={(value) => setFilter("mdaId", value)}
              options={mdaOptions}
              label="Filter by MDA"
              allLabel="All MDAs"
            />
            <StatusFilter
              value={overdue}
              onChange={(value) => setFilter("overdue", value)}
              options={OVERDUE_FILTER}
              label="Filter by overdue"
              allLabel="Overdue or not"
            />
          </div>
        )
      }
    />
  );
}
