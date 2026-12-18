import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { Download, Flag, Printer } from "lucide-react";
import { useMemo } from "react";
import useGetFees from "@/api/payment/use-get-fees";
import { PermitRecord, PermitStatus } from "@/api/permits/types";
import useGetPermits from "@/api/permits/use-get-permits";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import DataTableSSR from "@/components/ui/table/datatable-ssr";
import StatusFilter from "@/components/ui/table/status-filter";
import useAccess from "@/hooks/use-access";
import useGlobalProvider from "@/hooks/use-global-provider";
import useTableFilters from "@/hooks/use-table-filters";
import useViewPermit from "@/hooks/use-view-permit";
import { getErrorMessage } from "@/lib/api-error";
import { ALL, SearchField } from "@/lib/client-filter";
import { cn } from "@/lib/utils";
import { EntityType } from "@/types/enum";
import {
  ACTION_COPY,
  FLAG_FILTERS,
  getPermitActions,
  PERMIT_STATUSES,
  STATUS_LABELS,
} from "./permit-rules";

// The API searches, so nothing is matched in the browser.
const NO_FIELDS: SearchField<PermitRecord>[] = [];
const NO_FILTERS = {};

const STATUS_STYLES: Record<PermitStatus, string> = {
  ACTIVE: "border-green-200 bg-green-100 text-green-700",
  SUSPENDED: "border-amber-200 bg-amber-100 text-amber-700",
  REVOKED: "border-red-200 bg-red-100 text-red-700",
};

export default function PermitsTable() {
  const { can, isSuperAdmin } = useAccess();
  const canFlag = can("INSP_W", "INSP_A");
  const { onEdit } = useGlobalProvider();
  const { viewPermit, downloadPermit, loadingReference } = useViewPermit();
  const { data: fees } = useGetFees();
  const filters = useTableFilters<PermitRecord>({
    fields: NO_FIELDS,
    filterStatusLocally: false,
    filterBy: NO_FILTERS,
  });
  const { pageIndex, pageSize, filter, setFilter } = filters;
  const serviceType = filter("serviceType");
  const flagged = filter("flagged");

  const { data, isLoading, isFetching, error, refetch } = useGetPermits({
    page: pageIndex,
    size: pageSize,
    status: filters.apiStatus as PermitStatus | undefined,
    serviceType: serviceType === ALL ? undefined : serviceType,
    flagged: flagged === ALL ? undefined : flagged === "true",
    search: filters.search.trim() || undefined,
  });

  const serviceOptions = useMemo(
    () =>
      (fees ?? []).map(({ serviceType: value, name }) => ({
        value,
        label: name,
      })),
    [fees],
  );

  const columns: ColumnDef<PermitRecord>[] = useMemo(
    () => [
      {
        header: "#",
        id: "index",
        cell: ({ row }) => pageIndex * pageSize + row.index + 1,
      },
      {
        header: "Holder",
        accessorKey: "holderName",
        cell: ({ row }) => (
          <div>
            <p className="font-medium">{row.original.holderName}</p>
            {row.original.applicantEmail && (
              <p className="text-xs text-gray-500">
                {row.original.applicantEmail}
              </p>
            )}
          </div>
        ),
      },
      { header: "Permit", accessorKey: "serviceName" },
      {
        header: "Reference",
        accessorKey: "trackingReference",
        cell: ({ row }) => (
          <span className="font-mono text-xs">
            {row.original.trackingReference}
          </span>
        ),
      },
      {
        header: "Issued",
        accessorKey: "issuedAt",
        cell: ({ row }) =>
          format(new Date(row.original.issuedAt), "d MMM yyyy"),
      },
      {
        header: "Status",
        accessorKey: "status",
        cell: ({ row }) => {
          const { status, statusReason } = row.original;
          return (
            <div className="max-w-56 space-y-1">
              <Badge
                variant="outline"
                className={cn("font-bold", STATUS_STYLES[status])}
              >
                {STATUS_LABELS[status]}
              </Badge>
              {status !== "ACTIVE" && statusReason && (
                <p className="break-words text-xs text-gray-600">
                  {statusReason}
                </p>
              )}
            </div>
          );
        },
      },
      {
        header: "Flags",
        id: "flags",
        cell: ({ row }) => {
          const { flagCount, latestFlag } = row.original;
          if (!flagCount) return <span className="text-gray-400">None</span>;
          return (
            <div className="max-w-64 space-y-1 text-xs">
              <span className="inline-flex items-center gap-1 font-semibold text-red-600">
                <Flag size={12} /> {flagCount} open
              </span>
              {latestFlag && (
                <p className="break-words text-gray-600">
                  “{latestFlag.reason}” by {latestFlag.flaggedBy}
                </p>
              )}
            </div>
          );
        },
      },
      {
        header: "Actions",
        id: "actions",
        cell: ({ row }) => {
          const permit = row.original;
          const ref = permit.trackingReference;
          return (
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className="gap-1"
                disabled={!!loadingReference}
                onClick={() => viewPermit(ref)}
                aria-label={`View or print the permit for ${ref}`}
              >
                <Printer size={14} /> View
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="gap-1"
                disabled={!!loadingReference}
                onClick={() => downloadPermit(ref)}
                aria-label={`Download the permit for ${ref}`}
              >
                <Download size={14} /> Download
              </Button>
              {getPermitActions(permit, { isSuperAdmin, canFlag }).map(
                (action) => (
                  <Button
                    key={action}
                    variant="outline"
                    size="sm"
                    className={cn(
                      (action === "REVOKE" || action === "SUSPEND") &&
                        "border-red-300 text-red-700 hover:bg-red-50",
                    )}
                    aria-label={`${ACTION_COPY[action].label} ${ref}`}
                    onClick={() =>
                      onEdit({
                        data: { permit, action },
                        entity: EntityType.PERMIT_ACTION,
                      })
                    }
                  >
                    {ACTION_COPY[action].label}
                  </Button>
                ),
              )}
            </div>
          );
        },
      },
    ],
    [
      canFlag,
      downloadPermit,
      isSuperAdmin,
      loadingReference,
      onEdit,
      pageIndex,
      pageSize,
      viewPermit,
    ],
  );

  if (error && !data) {
    return (
      <div className="space-y-3 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        <p role="alert">
          {getErrorMessage(error, "Could not load the permits.")}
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
      isSearchable
      setSearchText={filters.setSearch}
      searchPlaceholder="Search holder, email or reference"
      toolbar={
        <div className="flex flex-wrap gap-2">
          <StatusFilter
            value={filters.status}
            onChange={filters.setStatus}
            options={PERMIT_STATUSES}
          />
          <StatusFilter
            value={serviceType}
            onChange={(value) => setFilter("serviceType", value)}
            options={serviceOptions}
            label="Filter by permit type"
            allLabel="All permit types"
          />
          <StatusFilter
            value={flagged}
            onChange={(value) => setFilter("flagged", value)}
            options={FLAG_FILTERS}
            label="Filter by flags"
            allLabel="Flagged or not"
          />
        </div>
      }
    />
  );
}
