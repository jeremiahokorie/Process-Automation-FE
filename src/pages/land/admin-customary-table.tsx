import DataTableSSR from "@/components/ui/table/datatable-ssr";
import { ColumnDef, VisibilityState } from "@tanstack/react-table";
import { useMemo, useState } from "react";
import useGetCustomary from "@/api/land/use-get-customary";
import { nairaFormat } from "@/lib/helpers";
import { useListFilter } from "@/hooks/use-client-filter";
import useTableFilters from "@/hooks/use-table-filters";
import StatusFilter from "@/components/ui/table/status-filter";
import StatusText from "@/components/ui/table/status-text";
import { REVIEW_STATUSES, SearchField } from "@/lib/client-filter";

const SEARCH_FIELDS: SearchField<any>[] = [
  (row) => row.applicantTitle,
  (row) => row.firstName,
  (row) => row.lastName,
  (row) => row.email,
  (row) => row.phoneNumber,
  (row) => row.occupation,
  (row) => row.landPurpose,
  (row) => row.townOrArea,
  (row) => row.lga,
  (row) => row.status,
];

const AdminCustomaryTable = () => {
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    homeAddress: false,
    maritalStatus: false,
    communityConsentDate: false,
    nationality: false,
    townOrArea: false,
    applicationFeeAmount: false,
  });
  const filters = useTableFilters({ fields: SEARCH_FIELDS });
  const { pageIndex, pageSize, offset } = filters;

  // The API returns one list, so search, status and paging happen here.
  const { data, isLoading } = useGetCustomary();
  const table = useListFilter<any>(data, {
    keep: filters.keep,
    pageIndex,
    pageSize,
  });

  // const handleApprovalModal = useCallback(
  //   (data: any) => {
  //     setApprovalModal(!approvalModal);
  //     setSelectedRent(data);
  //     setReject(false);
  //   },
  //   [approvalModal]
  // );

  // const handleRejectModal = useCallback(
  //   (data: any) => {
  //     setReject(true);
  //     setApprovalModal(!approvalModal);
  //     setSelectedRent(data);
  //   },
  //   [approvalModal]
  // );

  //   const processApproval = () => {};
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
        accessorKey: "applicantName",
        header: "Applicant Name ",
        cell: ({ row }) =>
          row.original.firstName
            ? `${row.original.applicantTitle} ${row.original.firstName} ${row.original.lastName}`
            : "N/A",
      },
      {
        accessorKey: "applicationDate",
        header: "Applicant Date",
      },
      {
        accessorKey: "occupation",
        header: "Occupation",
        cell: ({ row }) => row.original.occupation || "N/A",
      },
      {
        accessorKey: "email",
        header: "Email",
        cell: ({ row }) => row.original.email || "N/A",
      },
      {
        accessorKey: "applicationFeeAmount",
        header: "Applicant Fee Amount",
        cell: ({ row }) => row.original.applicationFeeAmount || "N/A",
      },
      {
        accessorKey: "landPurpose",
        header: "Land Purpose",
        cell: ({ row }) => row.original.landPurpose || "N/A",
      },
      {
        accessorKey: "townOrArea",
        header: "Town Or Area",
        cell: ({ row }) => row.original.townOrArea || "N/A",
      },
      {
        accessorKey: "stateOfOrigin",
        header: "State Of Origin",
        cell: ({ row }) => row.original.stateOfOrigin || "N/A",
      },
      {
        accessorKey: "homeAddress",
        header: "Home Address",
        cell: ({ row }) => row.original.homeAddress || "N/A",
      },
      {
        accessorKey: "nationality",
        header: "Nationality",
      },
      {
        accessorKey: "maritalStatus",
        header: "Marital Status",
      },
      {
        accessorKey: "communityConsentDate",
        header: "Community Consent Date",
        cell: ({ row }) => row.original.communityConsentDate || "N/A",
      },
      {
        accessorKey: "proposedDevelopmentCost",
        header: "Proposed Development Cost",
        cell: ({ row }) =>
          nairaFormat.format(row.original.proposedDevelopmentCost) || "N/A",
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => <StatusText status={row.original.status} />,
      },
      // {
      //   accessorKey: "createdAt",
      //   header: "Created Date",
      //   cell: ({ row }) => {
      //     const { createdAt } = row?.original as any;
      //     return format(createdAt, "do MMMM, yyyy");
      //   },
      // },
    ],
    [offset],
  );

  return (
    <div>
      <section>
        <section className="my-5 flex justify-between">
          <div>
            <h2 className="text-2xl font-semibold">
              Manage all Customary allocation
            </h2>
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
          columnVisibility={columnVisibility}
          setColumnVisibility={setColumnVisibility}
          setSearchText={filters.setSearch}
          searchPlaceholder="Search name, email, phone or town"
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

export default AdminCustomaryTable;
