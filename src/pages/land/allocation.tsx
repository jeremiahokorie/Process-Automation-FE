import DataTableSSR from "@/components/ui/table/datatable-ssr";
import {
  ColumnDef,
  PaginationState,
  VisibilityState,
} from "@tanstack/react-table";
import { useMemo, useState } from "react";
import useGetAllocations from "@/api/land/use-get-allocations";
import { ApprovalStatus } from "@/lib/constants";
// import AllocationModal from "./allocation-modal";

const StatutoryTable = () => {
  // const [reject, setReject] = useState(false);
  // const [approvalModal, setApprovalModal] = useState(false);
  // const [selectedStatutory, setSelectedStatutory] = useState({});
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    homeAddress: false,
    maritalStatus: false,
    communityConsentDate: false,
    nationality: false,
    plotType: false,
    isLandDeveloped: false,
    townOrArea: false,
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

  // const handleApprovalModal = useCallback(
  //   (data: any) => {
  //     setApprovalModal(!approvalModal);
  //     setSelectedStatutory(data);
  //     setReject(false);
  //   },
  //   [approvalModal]
  // );

  // const handleRejectModal = useCallback(
  //   (data: any) => {
  //     setReject(true);
  //     setApprovalModal(!approvalModal);
  //     setSelectedStatutory(data);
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
        accessorKey: "applicationDate",
        header: "Applicant Date",
        cell: ({ row }) => row.original.applicationDate || "N/A",
      },
      {
        accessorKey: "applicationFeeAmount",
        header: "Applicant Fee Amount",
      },
      {
        accessorKey: "phoneNumber",
        header: "Phone Number",
      },
      {
        accessorKey: "email",
        header: "Email",
      },
      {
        accessorKey: "homeAddress",
        header: "Home Address",
      },
      {
        accessorKey: "townOrArea",
        header: "Town Or Area",
      },
      {
        accessorKey: "stateOfOrigin",
        header: "State of Origin",
      },
      {
        accessorKey: "nationality",
        header: "Nationality",
      },
      {
        accessorKey: "plotType",
        header: "Plot Type",
      },
      {
        accessorKey: "ownsStateLand",
        header: "Owns State Land",
        cell: ({ row }) => (row.original.ownsStateLand === true ? "Yes" : "No"),
      },
      {
        accessorKey: "isLandDeveloped",
        header: "Is Land Developed",
        cell: ({ row }) =>
          row.original.isLandDeveloped === true ? "Yes" : "No",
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
      // {
      //   accessorKey: "createdAt",
      //   header: "Created Date",
      //   cell: ({ row }) => {
      //     const { createdAt } = row?.original as any;
      //     return format(createdAt, "do MMMM, yyyy");
      //   },
      // },
    ],
    [],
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
          pageCount={data?.totalPages}
          totalRecords={data?.totalElements}
          columns={columns}
          isLoading={isLoading}
          pagination={pagination}
          setPagination={setPagination}
          pageSizeOptions={[5, 10, 20, 30, 50]}
          columnVisibility={columnVisibility}
          setColumnVisibility={setColumnVisibility}
        />
      </section>
      {/* <AllocationModal
        reject={reject}
        open={approvalModal}
        message="Please add comment"
        selectedStatutory={selectedStatutory}
        // handleSubmit={processApproval}
        handleClose={() => setApprovalModal(false)}
        // isPending={isHOM ? isPending : isPendingAHOM}
      /> */}
    </div>
  );
};

export default StatutoryTable;
