import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ColumnDef } from "@tanstack/react-table";
import type { VehicleLicence } from "@/api/transport/types";
import useGetVehicleLicences from "@/api/transport/use-get-vehicle-licences";
import PaymentStatusBadge from "@/components/payment/payment-status-badge";
import ReviewLink from "@/components/payment/review-link";
import DataTableSSR from "@/components/ui/table/datatable-ssr";
import StatusFilter from "@/components/ui/table/status-filter";
import StatusText from "@/components/ui/table/status-text";
import useAccess from "@/hooks/use-access";
import useFilteredList from "@/hooks/use-filtered-list";
import useTableFilters from "@/hooks/use-table-filters";
import { REVIEW_STATUSES, SearchField } from "@/lib/client-filter";
import { cn } from "@/lib/utils";
import {
  categoryLabel,
  formatDay,
  licenceActions,
} from "@/lib/vehicle-licence";
import ExpiryBadge from "./expiry-badge";

const SEARCH_FIELDS: SearchField<VehicleLicence>[] = [
  (row) => row.plateNumber,
  (row) => row.licenceNumber,
  (row) => row.make,
  (row) => row.model,
  (row) => row.ownerName,
];

const actionLink = "font-medium text-blue-600 underline";

/**
 * The licences the API returns to this user: their own, or everyone's for
 * staff. The API filters by status; the search box finds a plate on the page.
 */
export default function LicencesTable({ staff = false }: { staff?: boolean }) {
  const { can, isSuperAdmin } = useAccess();
  const [searchParams] = useSearchParams();
  const filters = useTableFilters<VehicleLicence>({
    fields: SEARCH_FIELDS,
    filterStatusLocally: false,
    initialSearch: searchParams.get("search") ?? "",
  });
  const { pageIndex, pageSize, offset } = filters;

  const { isLoading, ...table } = useFilteredList<VehicleLicence>(
    useGetVehicleLicences,
    {
      pageIndex,
      pageSize,
      keep: filters.keep,
      isFiltering: filters.hasSearch,
      params: { status: filters.apiStatus },
    },
  );

  const who = useMemo(
    () => ({
      canWrite: can("TRN_W"),
      isOfficer: can("INSP_W", "INSP_A"),
      canReject: can("TRN_A"),
      isSuperAdmin,
      isOwnerView: !staff,
    }),
    [can, isSuperAdmin, staff],
  );

  const columns = useMemo<ColumnDef<VehicleLicence>[]>(() => {
    const list: ColumnDef<VehicleLicence>[] = [
      {
        id: "serial",
        header: "#",
        cell: ({ row }) => (
          <span className="font-bold">{offset + row.index + 1}</span>
        ),
      },
      {
        accessorKey: "plateNumber",
        header: "Plate number",
        cell: ({ row }) => (
          <Link
            to={`/vehicle-licence/${row.original.id}`}
            className="font-mono font-semibold text-blue-700 hover:underline"
          >
            {row.original.plateNumber}
          </Link>
        ),
      },
      {
        id: "vehicle",
        header: "Vehicle",
        cell: ({ row }) => (
          <div className="min-w-32">
            <p className="font-medium">
              {[row.original.make, row.original.model]
                .filter(Boolean)
                .join(" ")}
            </p>
            <p className="text-xs text-slate-500">
              {categoryLabel(row.original.vehicleCategory)}
            </p>
          </div>
        ),
      },
    ];
    if (staff) {
      list.push({
        accessorKey: "ownerName",
        header: "Owner",
        cell: ({ row }) => (
          <div className="min-w-32">
            <p className="font-medium">{row.original.ownerName}</p>
            <p className="text-xs text-slate-500">
              {[row.original.ward, row.original.localGovernment]
                .filter(Boolean)
                .join(", ") || "—"}
            </p>
          </div>
        ),
      });
    }
    list.push(
      {
        accessorKey: "licenceNumber",
        header: "Licence number",
        cell: ({ row }) => (
          <span className="font-mono text-sm">
            {row.original.licenceNumber || "Not issued yet"}
          </span>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
          <div className="flex flex-col items-start gap-1">
            <StatusText status={row.original.status} />
            <ExpiryBadge licence={row.original} />
            {row.original.status === "PENDING" && (
              <PaymentStatusBadge
                status={row.original.isPayed ? "PAID" : "UNPAID"}
              />
            )}
          </div>
        ),
      },
      {
        accessorKey: "expiresAt",
        header: "Expires",
        cell: ({ row }) => formatDay(row.original.expiresAt),
      },
      {
        id: "action",
        header: "Actions",
        cell: ({ row }) => {
          const licence = row.original;
          const actions = licenceActions(licence, who);
          return (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              <Link
                to={`/vehicle-licence/${licence.id}`}
                className={actionLink}
              >
                {staff && (actions.review || actions.approve || actions.reject)
                  ? "Decide"
                  : "View"}
              </Link>
              {actions.pay && (
                // The list has no tracking reference: My Applications has the payment.
                <Link to="/tracking" className={actionLink}>
                  Pay now
                </Link>
              )}
              {actions.renew && (
                <Link
                  to={`/vehicle-licence/renew/${licence.id}`}
                  className={cn(
                    actionLink,
                    actions.renewUrgent && "font-bold text-red-600",
                  )}
                >
                  Renew
                </Link>
              )}
              {actions.applyAgain && (
                <Link
                  to={`/vehicle-licence/apply?from=${licence.id}`}
                  className={actionLink}
                >
                  Apply again
                </Link>
              )}
              {staff && licence.isPayed && <ReviewLink />}
            </div>
          );
        },
      },
    );
    return list;
  }, [offset, staff, who]);

  return (
    <DataTableSSR
      data={table.rows}
      pageCount={table.pageCount}
      totalRecords={table.totalRecords}
      columns={columns}
      isLoading={isLoading}
      pagination={filters.pagination}
      setPagination={filters.setPagination}
      pageSizeOptions={[10, 20, 50, 100]}
      setSearchText={filters.setSearch}
      initialSearch={filters.search}
      searchPlaceholder="Search plate number, licence or owner"
      toolbar={
        <StatusFilter
          value={filters.status}
          onChange={filters.setStatus}
          options={REVIEW_STATUSES}
        />
      }
    />
  );
}
