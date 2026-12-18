import DataTableSSR from "@/components/ui/table/datatable-ssr";
import { ColumnDef, VisibilityState } from "@tanstack/react-table";
import { useMemo, useState } from "react";
import { useGetHealthRecords } from "@/api/health/use-get-health-summary";
import { useGetResearchApplications } from "@/api/health/hooks";
import useFilteredList from "@/hooks/use-filtered-list";
import useTableFilters from "@/hooks/use-table-filters";
import StatusFilter from "@/components/ui/table/status-filter";
import StatusText from "@/components/ui/table/status-text";
import ApplicationActions from "@/components/payment/application-actions";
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

/** Research applications come back in the facility shape: the project title as `facilityName`, the institution as `address`. */
const HEALTH_KINDS = {
  facilities: {
    label: "Health facilities",
    useList: useGetHealthRecords,
    nameHeader: "Facility Name",
    typeHeader: "Facility Type" as string | undefined,
    addressHeader: "Address",
    searchPlaceholder: "Search facility, type, location or reference",
  },
  research: {
    label: "Research approvals",
    useList: useGetResearchApplications,
    nameHeader: "Project Title",
    typeHeader: undefined,
    addressHeader: "Institution",
    searchPlaceholder: "Search project, institution or location",
  },
};
type HealthKind = keyof typeof HEALTH_KINDS;

const UserHealthTable = () => {
  const [kind, setKind] = useState<HealthKind>("facilities");
  return (
    <div className="w-full">
      <section className="my-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-semibold">Health Records</h2>
        <KindSwitch
          label="Show"
          value={kind}
          options={HEALTH_KINDS}
          onChange={setKind}
        />
      </section>
      {/* A new table for each kind, so paging and filters start again. */}
      <HealthRecordsTable key={kind} kind={kind} />
    </div>
  );
};

function HealthRecordsTable({ kind }: { kind: HealthKind }) {
  const config = HEALTH_KINDS[kind];
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    email: false,
    phone: false,
  });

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
        cell: ({ row }: any) => {
          const serialNumber = offset + row.index + 1;
          return <span className="font-bold uppercase">{serialNumber}</span>;
        },
        enableHiding: false,
      },
      {
        accessorKey: "facilityName",
        header: config.nameHeader,
      },
      ...(config.typeHeader
        ? [{ accessorKey: "facilityType", header: config.typeHeader }]
        : []),
      ...(kind === "facilities"
        ? [
            { accessorKey: "phone", header: "Phone" },
            { accessorKey: "email", header: "Email" },
          ]
        : []),
      {
        accessorKey: "address",
        header: config.addressHeader,
      },
      locationColumn,
      {
        accessorKey: "createdAt",
        header: "Application Date",
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => <StatusText status={row.original.status} />,
      },
      {
        header: "Action",
        id: "action",
        cell: ({ row }) => (
          <ApplicationActions
            status={row.original.status}
            payment={row.original.payment}
          />
        ),
      },
    ],
    [offset, config, kind],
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

export default UserHealthTable;
