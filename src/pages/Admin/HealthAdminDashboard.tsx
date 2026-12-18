import DataTableSSR from "@/components/ui/table/datatable-ssr";
import { ColumnDef, VisibilityState } from "@tanstack/react-table";
import { useMemo, useState } from "react";
import {
  useGetHealthFacilities,
  useGetResearchApplications,
} from "@/api/health/hooks";
import useFilteredList from "@/hooks/use-filtered-list";
import useTableFilters from "@/hooks/use-table-filters";
import StatusFilter from "@/components/ui/table/status-filter";
import StatusText from "@/components/ui/table/status-text";
import ReviewLink from "@/components/payment/review-link";
import PaymentStatusBadge from "@/components/payment/payment-status-badge";
import KindSwitch from "@/components/location/kind-switch";
import {
  locationColumn,
  LOCATION_SEARCH_FIELDS,
} from "@/components/location/location-column";
import { REVIEW_STATUSES, SearchField } from "@/lib/client-filter";

const SEARCH_FIELDS: SearchField<any>[] = [
  (row) => row.facilityName,
  (row) => row.facilityType,
  (row) => row.ownerName,
  (row) => row.email,
  (row) => row.phone,
  (row) => row.address,
  (row) => row.status,
  (row) => row.payment?.trackingReference,
  ...LOCATION_SEARCH_FIELDS,
];

const KINDS = {
  facilities: {
    label: "Health facilities",
    useList: useGetHealthFacilities,
    nameHeader: "Facility Name",
    typeHeader: "Type" as string | undefined,
    ownerHeader: "Owner",
    searchPlaceholder: "Search facility, owner, email, location or reference",
  },
  // Research comes back in the facility shape, the institution as `address`.
  research: {
    label: "Research approvals",
    useList: useGetResearchApplications,
    nameHeader: "Project Title",
    typeHeader: undefined,
    ownerHeader: undefined as string | undefined,
    searchPlaceholder: "Search project, institution, location or reference",
  },
};
type Kind = keyof typeof KINDS;

const HealthAdminDashboard = () => {
  const [kind, setKind] = useState<Kind>("facilities");
  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold">Health Application Management</h2>
        <KindSwitch
          label="Show"
          value={kind}
          options={KINDS}
          onChange={setKind}
        />
      </div>
      {/* A new table for each kind, so paging and filters start again. */}
      <ApplicationsTable key={kind} kind={kind} />
    </div>
  );
};

function ApplicationsTable({ kind }: { kind: Kind }) {
  const config = KINDS[kind];
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});

  // The API filters by status but cannot search, so a search loads every
  // record with the chosen status once.
  const filters = useTableFilters({
    fields: SEARCH_FIELDS,
    filterStatusLocally: false,
  });
  const { pageIndex, pageSize, offset } = filters;
  const { isLoading, ...table } = useFilteredList<any>(config.useList, {
    pageIndex,
    pageSize,
    keep: filters.keep,
    isFiltering: filters.hasSearch,
    params: { status: filters.apiStatus },
  });

  const columns = useMemo<ColumnDef<any>[]>(
    () => [
      {
        accessorKey: "serialNumber",
        header: "#",
        cell: ({ row }) => (
          <span className="font-bold">{offset + row.index + 1}</span>
        ),
      },
      { accessorKey: "facilityName", header: config.nameHeader },
      ...(config.typeHeader
        ? [{ accessorKey: "facilityType", header: config.typeHeader }]
        : []),
      ...(config.ownerHeader
        ? [{ accessorKey: "ownerName", header: config.ownerHeader }]
        : [{ accessorKey: "address", header: "Institution" }]),
      locationColumn,
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => <StatusText status={row.original.status} />,
      },
      { accessorKey: "createdAt", header: "Submitted" },
      {
        id: "payment",
        header: "Payment",
        cell: ({ row }) => (
          <PaymentStatusBadge status={row.original.payment?.paymentStatus} />
        ),
      },
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => <ReviewLink payment={row.original.payment} />,
      },
    ],
    [offset, config],
  );

  return (
    <DataTableSSR
      data={table.rows}
      pageCount={table.pageCount}
      totalRecords={table.totalRecords}
      columns={columns}
      isLoading={isLoading}
      pagination={filters.pagination}
      setPagination={filters.setPagination}
      pageSizeOptions={[5, 10, 20, 30, 50]}
      columnVisibility={columnVisibility}
      setColumnVisibility={setColumnVisibility}
      setSearchText={filters.setSearch}
      searchPlaceholder={config.searchPlaceholder}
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

export default HealthAdminDashboard;
