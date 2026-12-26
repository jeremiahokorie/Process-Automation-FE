import DataTableSSR from "@/components/ui/table/datatable-ssr";
import { ColumnDef, VisibilityState } from "@tanstack/react-table";
import { useCallback, useMemo, useState } from "react";
import { format } from "date-fns";
import DescriptionText from "@/components/declaration/description-text";
import useAccess from "@/hooks/use-access";
import useGetCof0 from "@/api/land/use-get-cof0";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import COf0Modal from "./cofo-modal";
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

const OccupancyTable = () => {
  const { can, isSuperAdmin } = useAccess();
  // Approval is final, so only super admins give it; COO_A holders may still reject.
  const canApprove = isSuperAdmin;
  const canReject = can("COO_A");
  const [reject, setReject] = useState(false);
  const [selectedCOFO, setSelectedCOFO] = useState({});
  const [approvalModal, setApprovalModal] = useState(false);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    districtHeadLetter: false,
    surveyData: false,
    localGovernmentConfirmationLetter: false,
  });
  const filters = useTableFilters({ fields: SEARCH_FIELDS });
  const { pageIndex, pageSize, offset } = filters;

  // The API returns one list, so search, status and paging happen here.
  const { data, isLoading } = useGetCof0();
  const table = useListFilter<any>(data, {
    keep: filters.keep,
    pageIndex,
    pageSize,
  });

  const handleApprovalModal = useCallback(
    (data: any) => {
      setApprovalModal(!approvalModal);
      setSelectedCOFO(data);
      setReject(false);
    },
    [approvalModal],
  );

  const handleRejectModal = useCallback(
    (data: any) => {
      setReject(true);
      setApprovalModal(!approvalModal);
      setSelectedCOFO(data);
    },
    [approvalModal],
  );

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
        accessorKey: "districtHeadLetter",
        header: "District Head Letter",
      },
      {
        accessorKey: "salesAgreement",
        header: "Sales Agreement",
      },
      {
        accessorKey: "declarationOfAge",
        header: "Declaration Of Age",
      },
      {
        accessorKey: "taxClearance",
        header: "Tax Clearance",
      },
      {
        accessorKey: "surveyData",
        header: "Survey Data",
      },
      {
        accessorKey: "localGovernmentConfirmationLetter",
        header: "Local Government Confirmation Letter",
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => <StatusText status={row.original.status} />,
      },
      {
        accessorKey: "createdAt",
        header: "Created Date",
        cell: ({ row }) => {
          const { createdAt } = row?.original as any;
          return format(createdAt, "do MMMM, yyyy");
        },
      },
      ...(canApprove || canReject
        ? [
            {
              header: "...",
              id: "action",
              cell: ({ row }) => (
                <div className="flex items-center justify-center gap-3">
                  {canApprove && (
                    <button
                      type="button"
                      aria-label={`Approve ${row.original.applicantName}`}
                      onClick={() => handleApprovalModal(row.original)}
                    >
                      <ThumbsUp color="green" size={20} />
                    </button>
                  )}
                  {canReject && (
                    <button
                      type="button"
                      aria-label={`Reject ${row.original.applicantName}`}
                      onClick={() => handleRejectModal(row.original)}
                    >
                      <ThumbsDown color="red" size={20} />
                    </button>
                  )}
                </div>
              ),
            } satisfies ColumnDef<any>,
          ]
        : []),
    ],
    [canApprove, canReject, handleApprovalModal, handleRejectModal, offset],
  );

  return (
    <div>
      <section>
        <section className="my-5 flex justify-between">
          <div>
            <h2 className="text-2xl font-semibold">
              Certificate of Occupancy (C of O)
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
      <COf0Modal
        reject={reject}
        open={approvalModal}
        message="Please add comment"
        selectedCOFO={selectedCOFO}
        // handleSubmit={processApproval}
        handleClose={() => setApprovalModal(false)}
      />
    </div>
  );
};

export default OccupancyTable;
