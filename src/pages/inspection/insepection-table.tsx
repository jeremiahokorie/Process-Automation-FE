import DataTableSSR from "@/components/ui/table/datatable-ssr";
import {
  ColumnDef,
  PaginationState,
  VisibilityState,
} from "@tanstack/react-table";
import { View } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import useGetInspection from "@/api/inspection/use-get-inspectation";
import { format } from "date-fns";
import { ApprovalStatus } from "@/lib/constants";
import InspectionModal from "./inspection-modal";

const InspectionTable = () => {
  const [approvalModal, setApprovalModal] = useState(false);
  const [selectedInspection, setSelectedInspection] = useState({});

  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    notes: false,
  });
  const [{ pageIndex, pageSize }, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 100,
  });

  const handleApprovalModal = useCallback(
    (data: any) => {
      setApprovalModal(!approvalModal);
      setSelectedInspection(data);
    },
    [approvalModal],
  );

  const pagination = useMemo(() => {
    return {
      pageIndex,
      pageSize,
    };
  }, [pageIndex, pageSize]);

  const fetchDataOptions = useMemo(() => {
    const params: any = {
      page: pageIndex,
      size: pageSize,
    };

    return params;
  }, [pageIndex, pageSize]);

  const { data, isLoading } = useGetInspection(fetchDataOptions);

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
        accessorKey: "applicationType",
        header: "Business Name",
      },
      {
        accessorKey: "applicantName",
        header: "Applicant Name",
      },
      {
        accessorKey: "sourceService",
        header: "Service Requested",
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
        accessorKey: "updatedAt",
        header: "Updated Date",
        cell: ({ row }) => {
          const { updatedAt } = row?.original as any;
          return format(updatedAt, "do MMMM, yyyy");
        },
      },
      {
        accessorKey: "assignedTo",
        header: "Approved By",
        cell: ({ row }) => {
          const { assignedTo } = row?.original as any;
          return <span> {assignedTo || "N/A"} </span>;
        },
      },
      {
        accessorKey: "notes",
        header: "Approval comment",
        cell: ({ row }) => {
          const { notes } = row?.original as any;
          return <span> {notes || "N/A"} </span>;
        },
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
        // accessorKey: "approved",
        header: "",
        id: "action",
        cell: ({ row }) => {
          return (
            <span>
              <View
                color="green"
                size={20}
                className="text-royal"
                onClick={() => handleApprovalModal(row.original)}
              />
            </span>
          );
        },
      },
    ],
    [handleApprovalModal],
  );

  return (
    <div>
      <section>
        <section className="my-5 flex justify-between">
          <div>
            <h2 className="text-2xl font-semibold">Manage All Request</h2>
          </div>
        </section>
        <DataTableSSR
          // data={data || []}
          data={data?.content || []}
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
      <InspectionModal
        open={approvalModal}
        // message="Please add comment"
        selectedInspection={selectedInspection}
        // handleSubmit={processApproval}
        handleClose={() => setApprovalModal(false)}
      />
    </div>
  );
};

export default InspectionTable;
