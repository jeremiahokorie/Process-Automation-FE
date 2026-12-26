import DataTableSSR from "@/components/ui/table/datatable-ssr";
import { ColumnDef } from "@tanstack/react-table";
import { useMemo } from "react";
import { format } from "date-fns";
import DescriptionText from "@/components/declaration/description-text";
import useGetAllocations from "@/api/land/use-get-allocations";
import { useListFilter } from "@/hooks/use-client-filter";
import useTableFilters from "@/hooks/use-table-filters";
import StatusFilter from "@/components/ui/table/status-filter";
import StatusText from "@/components/ui/table/status-text";
import { REVIEW_STATUSES, SearchField } from "@/lib/client-filter";

const SEARCH_FIELDS: SearchField<any>[] = [
  (row) => row.applicantName,
  (row) => row.applicantEmail,
  (row) => row.status,
];

interface IProps {
  title?: string;
}

/**
 * Statutory allocations. The API returns one list (everyone's for staff, the
 * applicant's own otherwise), so search, status and paging happen here.
 */
const StatutoryTable = ({
  title = "Manage all Statutory Allocation",
}: IProps) => {
  const filters = useTableFilters({ fields: SEARCH_FIELDS });
  const { pageIndex, pageSize, offset } = filters;

  const { data, isLoading } = useGetAllocations();
  const table = useListFilter<any>(data, {
    keep: filters.keep,
    pageIndex,
    pageSize,
  });

  const columns = useMemo<ColumnDef<any>[]>(
    () => [
      {
        accessorKey: "serialNumber",
        header: "#",
        cell: ({ row }) => (
          <span className="font-bold uppercase">{offset + row.index + 1}</span>
        ),
        enableHiding: false,
      },
      {
        accessorKey: "applicantName",
        header: "Applicant Name",
        cell: ({ row }) => row.original.applicantName || "N/A",
      },
      {
        accessorKey: "description",
        header: "Description",
        cell: ({ row }) => (
          <DescriptionText
            value={row.original.description}
            truncate
            className="max-w-xs"
          />
        ),
      },
      {
        accessorKey: "applicantEmail",
        header: "Email",
        cell: ({ row }) => row.original.applicantEmail || "N/A",
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => <StatusText status={row.original.status} />,
      },
      {
        accessorKey: "createdAt",
        header: "Application Date",
        cell: ({ row }) =>
          row.original.createdAt
            ? format(row.original.createdAt, "do MMMM, yyyy")
            : "N/A",
      },
    ],
    [offset],
  );

  return (
    <div>
      <section>
        <section className="my-5 flex justify-between">
          <div>
            <h2 className="text-2xl font-semibold">{title}</h2>
          </div>
        </section>
        <DataTableSSR
          data={table.rows}
          pageCount={table.pageCount}
          totalRecords={table.totalRecords}
          columns={columns}
          isLoading={isLoading}
          pagination={filters.pagination}
          setPagination={filters.setPagination}
          pageSizeOptions={[5, 10, 20, 30, 50]}
          setSearchText={filters.setSearch}
          searchPlaceholder="Search name or email"
          toolbar={
            <StatusFilter
              value={filters.status}
              onChange={filters.setStatus}
              options={REVIEW_STATUSES}
            />
          }
        />
      </section>
    </div>
  );
};

export default StatutoryTable;
