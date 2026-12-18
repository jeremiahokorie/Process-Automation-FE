import DataTableSSR from "@/components/ui/table/datatable-ssr";
import { ColumnDef, VisibilityState } from "@tanstack/react-table";
import { useMemo, useState } from "react";
import { useGetEducationRecords } from "@/api/education/use-get-education-summary";
import { useGetLessonCentres } from "@/api/education/hooks";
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
  (row) => row.name,
  (row) => row.type,
  (row) => row.ownerName,
  (row) => row.email,
  (row) => row.phone,
  (row) => row.address,
  (row) => row.status,
  (row) => row.payment?.trackingReference,
  ...LOCATION_SEARCH_FIELDS,
];

/** A lesson centre's subject comes back as its `type`. */
const EDUCATION_KINDS = {
  schools: {
    label: "Schools",
    useList: useGetEducationRecords,
    nameHeader: "School Name",
    typeHeader: "Type",
    searchPlaceholder: "Search school, owner, location or reference",
  },
  lessonCentres: {
    label: "Lesson centres",
    useList: useGetLessonCentres,
    nameHeader: "Centre Name",
    typeHeader: "Subjects",
    searchPlaceholder: "Search centre, owner, location or reference",
  },
};
type EducationKind = keyof typeof EDUCATION_KINDS;

const UserEducationTable = () => {
  const [kind, setKind] = useState<EducationKind>("schools");
  return (
    <div className="w-full">
      <section className="my-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-semibold">Education Records</h2>
        <KindSwitch
          label="Show"
          value={kind}
          options={EDUCATION_KINDS}
          onChange={setKind}
        />
      </section>
      {/* A new table for each kind, so paging and filters start again. */}
      <EducationRecordsTable key={kind} kind={kind} />
    </div>
  );
};

function EducationRecordsTable({ kind }: { kind: EducationKind }) {
  const config = EDUCATION_KINDS[kind];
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
        accessorKey: "name",
        header: config.nameHeader,
      },
      {
        accessorKey: "ownerName",
        header: "Applicant Name",
      },
      {
        accessorKey: "phone",
        header: "Phone",
      },
      {
        accessorKey: "email",
        header: "Email",
      },
      {
        accessorKey: "type",
        header: config.typeHeader,
      },
      {
        accessorKey: "address",
        header: "Address",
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

export default UserEducationTable;
