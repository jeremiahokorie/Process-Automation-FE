import DataTableSSR from "@/components/ui/table/datatable-ssr";
import {
  ColumnDef,
  PaginationState,
  VisibilityState,
} from "@tanstack/react-table";
import { useMemo, useState } from "react";
import useGetCustomary from "@/api/land/use-get-customary";
import { nairaFormat } from "@/lib/helpers";
import { ApprovalStatus } from "@/lib/constants";
import AuthHTTP from "@/lib/http-client";
import { downloadFile } from "@/lib/download-utils";
import { toast } from "sonner";

const LandCustomaryTable = () => {
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    homeAddress: false,
    maritalStatus: false,
    communityConsentDate: false,
    nationality: false,
    townOrArea: false,
    applicationFeeAmount: false,
  });
  const [{ pageIndex, pageSize }, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const { data, isLoading } = useGetCustomary();

  const handleDownloadCofO = async (id: string) => {
    try {
      await downloadFile(
        AuthHTTP,
        `/api/lands/certificate-of-occupancy/${id}/download`,
        `CofO_Certificate_${id}.pdf`
      );
    } catch (error) {
      toast.error("Download failed", {
        description: "Certificate has not been issued yet or an error occurred.",
      });
    }
  };

  console.log({ data });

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
        cell: ({ row }) => row.original.townOrArea || "N/A",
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
        cell: ({ row }) =>
          row.original.status === ApprovalStatus.approved ? (
            <div className="flex flex-col gap-1">
              <span style={{ color: "#10B981" }}>APPROVED</span>
              <span
                onClick={() => handleDownloadCofO(row.original.id)}
                className="text-xs text-blue-600 underline cursor-pointer font-medium"
              >
                Download Certificate
              </span>
            </div>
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
              Manage all Customary Allocation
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
    </div>
  );
};

export default LandCustomaryTable;
