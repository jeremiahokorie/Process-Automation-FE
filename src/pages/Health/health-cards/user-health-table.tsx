import DataTableSSR from "@/components/ui/table/datatable-ssr";
import {
  ColumnDef,
  PaginationState,
  VisibilityState,
} from "@tanstack/react-table";
import { useMemo, useState } from "react";
import { ApprovalStatus } from "@/lib/constants";
import { useGetHealthRecords } from "@/api/health/use-get-health-summary";
import { toast } from "sonner";
import AuthHTTP from "@/lib/http-client";
import { downloadFile } from "@/lib/download-utils";

const UserHealthTable = () => {
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    email: false,
    phone: false,
  });
  const [{ pageIndex, pageSize }, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const fetchDataOptions = useMemo(() => {
    return {
      page: pageIndex,
      size: pageSize,
    };
  }, [pageIndex, pageSize]);

  const pagination = useMemo(() => {
    return {
      pageIndex,
      pageSize,
    };
  }, [pageIndex, pageSize]);

  const { data, isLoading } = useGetHealthRecords(fetchDataOptions);

  const handleDownloadPermit = async (applicationId: string) => {
    try {
      await downloadFile(
        AuthHTTP,
        `/health/${applicationId}/permit`,
        `Health_Permit_${applicationId}.pdf`
      );
    } catch (error) {
      toast.error("Download failed", {
        description: "Could not download permit. Please ensure the application is approved.",
      });
    }
  };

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
        accessorKey: "facilityName",
        header: "Facility Name",
      },
      {
        accessorKey: "facilityType",
        header: "Facility Type",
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
        accessorKey: "address",
        header: "Address",
      },
      {
        accessorKey: "createdAt",
        header: "Application Date",
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => {
          const status = row.original.status;
          switch (status) {
            case ApprovalStatus.approved:
              return <span style={{ color: "#10B981" }}>APPROVED</span>;
            case ApprovalStatus.pending:
              return <span style={{ color: "#FFA500" }}>PENDING</span>;
            case ApprovalStatus.rejected:
              return <span style={{ color: "#EF4444" }}>REJECTED</span>;
            case ApprovalStatus.under_review:
              return <span style={{ color: "#3B82F6" }}>UNDER REVIEW</span>;
            default:
              return <span style={{ color: "#6B7280" }}>{status}</span>;
          }
        },
      },
      {
        header: "Action",
        id: "action",
        cell: ({ row }) => {
          return (
            <div className="">
              {row.original.status === ApprovalStatus.approved ? (
                <span
                  onClick={() => handleDownloadPermit(row.original.id)}
                  className="text-green-600 underline cursor-pointer"
                >
                  Download Permit
                </span>
              ) : (
                <span className="text-gray-500 italic">Awaiting Approval</span>
              )}
            </div>
          );
        },
      },
    ],
    []
  );

  return (
    <div className="w-full">
      <section className="my-5 flex justify-between items-center">
        <h2 className="text-2xl font-semibold">Health Records</h2>
      </section>
      <DataTableSSR
        data={data?.content || []}
        pageCount={data?.totalPages}
        totalRecords={data?.totalElements}
        columns={columns}
        isLoading={isLoading}
        pagination={pagination}
        setPagination={setPagination}
        pageSizeOptions={[10, 20, 50]}
        columnVisibility={columnVisibility}
        setColumnVisibility={setColumnVisibility}
      />
    </div>
  );
};

export default UserHealthTable;
