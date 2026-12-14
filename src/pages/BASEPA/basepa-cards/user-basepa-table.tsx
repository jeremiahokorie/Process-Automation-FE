import DataTableSSR from "@/components/ui/table/datatable-ssr";
import {
  ColumnDef,
  PaginationState,
  VisibilityState,
} from "@tanstack/react-table";
import { useMemo, useState } from "react";
import { ApprovalStatus } from "@/lib/constants";
import useGetBasepa from "@/api/basepa/use-get-basepa";
import { toast } from "sonner";
import AuthHTTP from "@/lib/http-client";
import { downloadFile } from "@/lib/download-utils";
import { log } from "console";

const UserBasepaTable = () => {
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    wasteSource: false,
    email: false,
    permitType: false,
    phone: false,
    isPayed: false,
  });
  const [{ pageIndex, pageSize }, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 100,
  });

  const fetchDataOptions = useMemo(() => {
    const params: any = {
      page: pageIndex,
      size: pageSize,
    };

    return params;
  }, [pageIndex, pageSize]);

  const pagination = useMemo(() => {
    return {
      pageIndex,
      pageSize,
    };
  }, [pageIndex, pageSize]);

  const { data, isLoading } = useGetBasepa(fetchDataOptions);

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

  const handleDownloadPermit = async (applicationId: string) => {
    try {
      await downloadFile(
        AuthHTTP,
        `/api/environment/${applicationId}/permit`,
        `Environment_Permit_${applicationId}.pdf`
      );
    } catch (error) {
      toast.error("Download failed", {
        description: "Could not download permit. Please ensure the application is approved.",
      });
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
        accessorKey: "applicantName",
        header: "Applicant Name ",
      },
      {
        accessorKey: "contactPerson",
        header: "Contact Person",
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
        accessorKey: "permitType",
        header: "Permit Type",
      },
      {
        accessorKey: "wasteSource",
        header: "Waste Source",
      },
      {
        accessorKey: "disposalFrequency",
        header: "Disposal Frequency",
      },
      {
        accessorKey: "facilityName",
        header: "Facility Name",
      },
      {
        accessorKey: "hasEnvironmentalAudit",
        header: "Environmental Audit",
      },
      {
        accessorKey: "operationalLicenseNumber",
        header: "License Number",
      },
      {
        accessorKey: "isPayed",
        header: "Payment Made",
      },
      {
        accessorKey: "applicationDate",
        header: "Application Date",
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
                ) : row.original.status === ApprovalStatus.approved ? (
                  <span
                    onClick={() => handleDownloadPermit(row.original.id)}
                    className="text-green-600 underline cursor-pointer"
                  >
                    Download Permit
                  </span>
                ) : row.original.status === ApprovalStatus.pending || row.original.status === ApprovalStatus.rejected ? (
                  <span className="text-gray-500 italic">
                    Awaiting Review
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
            <h2 className="text-2xl font-semibold">ASEPA</h2>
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

export default UserBasepaTable;
