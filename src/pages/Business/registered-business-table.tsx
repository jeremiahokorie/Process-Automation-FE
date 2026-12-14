import DataTableSSR from "@/components/ui/table/datatable-ssr";
import {
  ColumnDef,
  PaginationState,
  VisibilityState,
} from "@tanstack/react-table";
import { useCallback, useMemo, useState } from "react";
import useGetBusiness from "@/api/business/use-get-business";
import { ThumbsDown, ThumbsUp, FileText } from "lucide-react";
import CommentAlert from "@/components/ui/alert-dialog/comment-alert";
import { ApprovalStatus } from "@/lib/constants";
import AuthHTTP from "@/lib/http-client";
import { downloadFile } from "@/lib/download-utils";

const RegisteredBusinessTable = () => {
  //   const { onModalOpen } = useGlobalProvider();
  const [reject, setReject] = useState(false);
  const [selectedBusiness, setSelectedBusiness] = useState({});
  const [approvalModal, setApprovalModal] = useState(false);

  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    businessNumber: false,
  });
  const [{ pageIndex, pageSize }, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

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

  const { data, isLoading } = useGetBusiness(fetchDataOptions);

  const handleApprovalModal = useCallback(
    (data: any) => {
      setApprovalModal(!approvalModal);
      setSelectedBusiness(data);
      setReject(false);
    },
    [approvalModal],
  );

  const handleRejectModal = useCallback(
    (data: any) => {
      setReject(true);
      setApprovalModal(!approvalModal);
      setSelectedBusiness(data);
    },
    [approvalModal],
  );

  const handleDownloadPermit = async (businessNumber: string) => {
    try {
      await downloadFile(
        AuthHTTP,
        `/business/${businessNumber}/permit`,
        `Business_Permit_${businessNumber}.pdf`
      );
    } catch (error) {
      console.error('Download failed:', error);
    }
  };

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
        accessorKey: "businessName",
        header: "Business Name ",
      },
      {
        accessorKey: "ownerName",
        header: "Owner Name",
      },
      {
        accessorKey: "address",
        header: "Address",
      },
      {
        accessorKey: "phone",
        header: "Phone Number",
      },
      {
        accessorKey: "email",
        header: "Email",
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
        accessorKey: "dateRegistered",
        header: "Date Registered",
      },
      {
        accessorKey: "businessNumber",
        header: "Business Number",
      },
      {
        header: "...",
        id: "action",
        cell: ({ row }) => {
          return (
            <div className="flex items-center justify-center gap-3">
              {row.original.status === ApprovalStatus.approved && (
                <div title="View Permit" className="cursor-pointer">
                  <FileText
                    color="blue"
                    size={20}
                    onClick={() => handleDownloadPermit(row.original.businessNumber)}
                  />
                </div>
              )}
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
            <h2 className="text-2xl font-semibold">Manage all Business</h2>
          </div>
          {/* 
          <div className="flex gap-3">
            <Button
              type="button"
              className="group flex items-center gap-2 active:bg-blue-200"
              onClick={() => onModalOpen(EntityType.MDA)}
              variant="outline"
              size="lg"
              label="New MDA"
              icon={CirclePlus}
            />
          </div> */}
        </section>
        <DataTableSSR
          data={data?.content || []}
          // data={data || []}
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
      <CommentAlert
        reject={reject}
        open={approvalModal}
        message="Please add comment"
        selectedBusiness={selectedBusiness}
        // handleSubmit={processApproval}
        handleClose={() => setApprovalModal(false)}
        // isPending={isHOM ? isPending : isPendingAHOM}
      />
    </div>
  );
};

export default RegisteredBusinessTable;
