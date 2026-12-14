import DataTableSSR from "@/components/ui/table/datatable-ssr";
import {
  ColumnDef,
  PaginationState,
  VisibilityState,
} from "@tanstack/react-table";
import { useMemo, useState } from "react";
import useGetBusiness from "@/api/business/use-get-business";
import { ApprovalStatus } from "@/lib/constants";
import { toast } from "sonner";
import AuthHTTP from "@/lib/http-client";
import { downloadFile } from "@/lib/download-utils";

const UserRegisteredTable = () => {
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    businessNumber: false,
  });
  const [{ pageIndex, pageSize }, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const fetchDataOptions = useMemo(() => {
    const params: any = {
      page: pageIndex,
      size: pageSize,
    };

    return params;
  }, [pageIndex, pageSize]);

  const { data, isLoading } = useGetBusiness(fetchDataOptions);

  const handlePrint = (data: any) => {
    if (data?.authorizationUrl === null) {
      toast.warning("Failed", {
        description:
          "No Authorization Url generated, please contact admin for support",
      });
      return;
    }

    // Define popup window size and position
    const width = 800;
    const height = 900;
    const left = window.screen.width / 2 - width / 2;
    const top = window.screen.height / 2 - height / 2;
    const isMobile =
      /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) ||
      window.innerWidth < 768;
    if (isMobile) {
      // Open in a new tab on mobile
      window.open(data?.authorizationUrl, "_blank");
    } else {
      // Open a popup window on desktop
      window.open(
        data?.authorizationUrl,
        "PrintWaybillWindow",
        `width=${width},height=${height},top=${top},left=${left},resizable=yes,scrollbars=yes`,
      );
    }
  };

  const handleDownloadPermit = async (businessNumber: string) => {
    try {
      await downloadFile(
        AuthHTTP,
        `/business/${businessNumber}/permit`,
        `Business_Permit_${businessNumber}.pdf`
      );
    } catch (error) {
      toast.error("Download failed", {
        description: "Could not download permit. Please ensure the business is approved.",
      });
    }
  };

  const pagination = useMemo(() => {
    return {
      pageIndex,
      pageSize,
    };
  }, [pageIndex, pageSize]);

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
            <div className="">
              <p>
                {row.original.status === "REVIEWED" ? (
                  <span
                    onClick={() => handlePrint(row.original)}
                    className="text-blue-500 underline"
                  >
                    Proceed to Payment{" "}
                  </span>
                ) : row.original.status === "APPROVED" ? (
                  <span
                    onClick={() => handleDownloadPermit(row.original.businessNumber)}
                    className="text-green-600 underline cursor-pointer"
                  >
                    Download Permit
                  </span>
                ) : (
                  <span>Awaiting Review</span>
                )}
              </p>
            </div>
          );
        },
      },
    ],
    [],
  );

  return (
    <div>
      <section>
        <section className="my-5 flex justify-between">
          <div>
            <h2 className="text-2xl font-semibold">Your registered Business</h2>
          </div>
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
    </div>
  );
};

export default UserRegisteredTable;
