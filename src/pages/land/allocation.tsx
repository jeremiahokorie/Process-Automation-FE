import DataTableSSR from "@/components/ui/table/datatable-ssr";
import {
  ColumnDef,
  PaginationState,
  VisibilityState,
} from "@tanstack/react-table";
import { useCallback, useMemo, useState } from "react";
import { format } from "date-fns";
import useGetAllocations from "@/api/land/use-get-allocations";
import { ApprovalStatus } from "@/lib/constants";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import AllocationModal from "./allocation-modal";

const StatutoryTable = () => {
  const [reject, setReject] = useState(false);
  const [approvalModal, setApprovalModal] = useState(false);
  const [selectedStatutory, setSelectedStatutory] = useState({});
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    administrativeCharges: false,
    passportPhotos: false,
    processingFees: false,
  });
  const [{ pageIndex, pageSize }, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const { data, isLoading } = useGetAllocations();

  const pagination = useMemo(() => {
    return {
      pageIndex,
      pageSize,
    };
  }, [pageIndex, pageSize]);

  const handleApprovalModal = useCallback(
    (data: any) => {
      setApprovalModal(!approvalModal);
      setSelectedStatutory(data);
      setReject(false);
    },
    [approvalModal],
  );

  const handleRejectModal = useCallback(
    (data: any) => {
      setReject(true);
      setApprovalModal(!approvalModal);
      setSelectedStatutory(data);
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
          const serialNumber = row.index + 1;
          return <span className="font-bold uppercase">{serialNumber}</span>;
        },
        enableHiding: false,
      },
      {
        accessorKey: "applicantName",
        header: "Applicant Name ",
      },
      {
        accessorKey: "passportPhotos",
        header: "Passport Photos",
      },
      {
        accessorKey: "taxClearances",
        header: "Tax Clearances",
      },
      {
        accessorKey: "declarationOfAge",
        header: "Declaration Of Age",
      },
      {
        accessorKey: "administrativeCharges",
        header: "Administrative Charges",
      },
      {
        accessorKey: "processingFees",
        header: "Processing Fees",
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) =>
          row.original.status === ApprovalStatus.approved ? (
            <span style={{ color: "#10B981" }}>APPROVED</span>
          ) : row.original.status === ApprovalStatus.pending ? (
            <span style={{ color: "#FFA500" }}>PENDING</span>
          ) : row.original.status === ApprovalStatus.rejected ? (
            <span style={{ color: "#EF4444" }}>REJECTED</span>
          ) : row.original.status === ApprovalStatus.under_review ? (
            <span style={{ color: "#3B82F6" }}>UNDER REVIEW</span>
          ) : row.original.status === ApprovalStatus.cancelled ? (
            <span style={{ color: "#6B7280" }}>CANCELLED</span>
          ) : row.original.status === ApprovalStatus.reviewed ? (
            <span style={{ color: "#7C3AED" }}>REVIEWED</span>
          ) : row.original.status === ApprovalStatus.verified ? (
            <span style={{ color: "#047857" }}>VERIFIED</span>
          ) : (
            ""
          ),
      },
      {
        accessorKey: "createdAt",
        header: "Created Date",
        cell: ({ row }) => {
          const { createdAt } = row?.original as any;
          return format(createdAt, "do MMMM, yyyy");
        },
      },
      {
        header: "...",
        id: "action",
        cell: ({ row }) => {
          return (
            <div className="flex items-center justify-center gap-3">
              <ThumbsUp
                color="green"
                size={20}
                onClick={() => handleApprovalModal(row.original)}
              />
              <ThumbsDown
                color="red"
                size={20}
                onClick={() => handleRejectModal(row.original)}
              />
            </div>
          );
        },
      },
    ],
    [handleApprovalModal, handleRejectModal],
  );

  return (
    <div>
      <section>
        <section className="my-5 flex justify-between">
          <div>
            <h2 className="text-2xl font-semibold">
              Manage all Statutory Allocation
            </h2>
          </div>
        </section>
        <DataTableSSR
          data={data || []}
          columns={columns}
          pageCount={20}
          totalRecords={12}
          pagination={pagination}
          isLoading={isLoading}
          setPagination={setPagination}
          pageSizeOptions={[5, 10, 20, 30, 50]}
          columnVisibility={columnVisibility}
          setColumnVisibility={setColumnVisibility}
        />
      </section>
      <AllocationModal
        reject={reject}
        open={approvalModal}
        message="Please add comment"
        selectedStatutory={selectedStatutory}
        // handleSubmit={processApproval}
        handleClose={() => setApprovalModal(false)}
        // isPending={isHOM ? isPending : isPendingAHOM}
      />
    </div>
  );
};

export default StatutoryTable;
