import DataTableSSR from "@/components/ui/table/datatable-ssr";
import {
  ColumnDef,
  PaginationState,
  VisibilityState,
} from "@tanstack/react-table";
import { useMemo, useState } from "react";
import { FileText } from "lucide-react";
import { ApprovalStatus } from "@/lib/constants";
import useGetBasepa from "@/api/basepa/use-get-basepa";
import ReviewLink from "@/components/payment/review-link";
import PaymentStatusBadge from "@/components/payment/payment-status-badge";
import useViewPermit from "@/hooks/use-view-permit";

const BasepaTable = () => {
  //   const { onModalOpen } = useGlobalProvider();
  const { viewPermit } = useViewPermit();

  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    wasteSource: false,
    email: false,
    permitType: false,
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

  const pagination = useMemo(() => {
    return {
      pageIndex,
      pageSize,
    };
  }, [pageIndex, pageSize]);

  const { data, isLoading } = useGetBasepa(fetchDataOptions);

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
        header: "Has Environmental Audit",
      },
      {
        accessorKey: "operationalLicenseNumber",
        header: "Operational License Number",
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
        accessorKey: "payment",
        header: "Payment",
        cell: ({ row }) => (
          <PaymentStatusBadge status={row.original.payment?.paymentStatus} />
        ),
      },
      {
        header: "...",
        id: "action",
        cell: ({ row }) => {
          return (
            <div className="flex items-center justify-center gap-3">
              {row.original.status === ApprovalStatus.approved &&
                row.original.payment?.trackingReference && (
                <div title="View Permit" className="cursor-pointer">
                  <FileText
                    color="blue"
                    size={20}
                    onClick={() =>
                      viewPermit(row.original.payment.trackingReference)
                    }
                  />
                </div>
              )}
              <ReviewLink payment={row.original.payment} />
            </div>
          );
        },
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  return (
    <div>
      <section>
        <section className="my-5 flex justify-between">
          <div>
            <h2 className="text-2xl font-semibold">Manage BASEPA</h2>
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
    </div>
  );
};

export default BasepaTable;
