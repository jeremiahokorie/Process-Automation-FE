import DataTableSSR from "@/components/ui/table/datatable-ssr";
import {
  ColumnDef,
  PaginationState,
  VisibilityState,
} from "@tanstack/react-table";
import { FileSearch, View } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import useGetInspection from "@/api/inspection/use-get-inspectation";
import { format } from "date-fns";
import InspectionModal from "./inspection-modal";
import { OverriddenBadge } from "@/components/approval/override-info";
import StatusText from "@/components/ui/table/status-text";
import { Inspection } from "@/api/inspection/types";
import PaymentStatusBadge from "@/components/payment/payment-status-badge";
import { Button } from "@/components/ui/button";
import StatusFilter from "@/components/ui/table/status-filter";
import useClientFilter from "@/hooks/use-client-filter";
import {
  ALL,
  matchesSearch,
  REVIEW_STATUSES,
  SearchField,
} from "@/lib/client-filter";

const PAYMENT_OPTIONS = [
  { value: "PAID", label: "Paid" },
  { value: "UNPAID", label: "Unpaid" },
];

const SEARCH_FIELDS: SearchField<Inspection>[] = [
  (row) => row.applicantName,
  (row) => row.applicationType,
  (row) => row.sourceService,
  (row) => row.trackingReference,
  (row) => row.assignedTo,
  (row) => row.status,
];

const InspectionTable = () => {
  const [approvalModal, setApprovalModal] = useState(false);
  const [selectedInspection, setSelectedInspection] =
    useState<Inspection | null>(null);
  const [paymentFilter, setPaymentFilter] = useState(ALL);
  const [statusFilter, setStatusFilter] = useState(ALL);
  const [searchText, setSearchText] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();
  // Set when an officer comes from "Review" on another table.
  const trackingReference = searchParams.get("trackingReference");

  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    notes: false,
  });
  const [{ pageIndex, pageSize }, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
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

  // The API cannot filter inspections, so a filter needs every record: otherwise
  // it would miss matches on the pages that are not loaded.
  const isFiltering =
    paymentFilter !== ALL ||
    statusFilter !== ALL ||
    !!searchText.trim() ||
    !!trackingReference;
  // While filtering, this first page only gives the record count, so it
  // stays the same when the user changes page.
  const fetchDataOptions = useMemo(
    () => ({ page: isFiltering ? 0 : pageIndex, size: pageSize }),
    [isFiltering, pageIndex, pageSize],
  );
  const { data, isLoading: isPageLoading } = useGetInspection(fetchDataOptions);
  const { data: allData, isLoading: isAllLoading } = useGetInspection(
    { page: 0, size: data?.totalElements },
    isFiltering && !!data?.totalElements,
  );
  const isLoading = isPageLoading || (isFiltering && isAllLoading);

  const keep = useCallback(
    (inspection: Inspection) =>
      (paymentFilter === ALL || inspection.paymentStatus === paymentFilter) &&
      (statusFilter === ALL || inspection.status === statusFilter) &&
      (!trackingReference ||
        inspection.trackingReference === trackingReference) &&
      matchesSearch(inspection, searchText, SEARCH_FIELDS),
    [paymentFilter, statusFilter, trackingReference, searchText],
  );

  const table = useClientFilter<Inspection>({
    page: data,
    all: allData,
    isFiltering,
    keep,
    pageIndex,
    pageSize,
  });

  useEffect(() => {
    setPagination((current) => ({ ...current, pageIndex: 0 }));
  }, [paymentFilter, statusFilter, trackingReference, searchText]);

  const columns = useMemo<ColumnDef<any>[]>(
    () => [
      {
        accessorKey: "serialNumber",
        header: "#",
        cell: ({ row }: any) => {
          const serialNumber = pageIndex * pageSize + row.index + 1;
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
        cell: ({ row }) => (
          <div className="flex flex-col items-start gap-1">
            <StatusText status={row.original.status} />
            <OverriddenBadge inspection={row.original} />
          </div>
        ),
      },
      {
        accessorKey: "paymentStatus",
        header: "Payment",
        cell: ({ row }) => (
          <>
            <PaymentStatusBadge status={row.original.paymentStatus} />
            {row.original.paymentStatus === "UNPAID" && (
              <p className="mt-1 text-xs text-gray-500">Awaiting payment</p>
            )}
          </>
        ),
      },
      {
        // accessorKey: "approved",
        header: "",
        id: "action",
        cell: ({ row }) => {
          return (
            <div className="flex items-center gap-3">
              <Link
                to={`/inspection/${row.original.id}/review`}
                aria-label={`Summary of ${row.original.applicantName}'s application`}
                title="Review everything submitted"
                className="inline-flex items-center gap-1 whitespace-nowrap text-sm font-medium text-blue-600 hover:underline"
              >
                <FileSearch size={18} /> Summary
              </Link>
              <button
                type="button"
                aria-label={`Open ${row.original.applicantName}`}
                title="Change status"
                onClick={() => handleApprovalModal(row.original)}
              >
                <View color="green" size={20} className="text-royal" />
              </button>
            </div>
          );
        },
      },
    ],
    [handleApprovalModal, pageIndex, pageSize],
  );

  return (
    <div>
      <section>
        <section className="my-5 flex justify-between">
          <div>
            <h2 className="text-2xl font-semibold">Manage All Request</h2>
            {trackingReference && (
              <p className="flex items-center gap-2 text-sm text-gray-500">
                Showing {trackingReference}
                <Button
                  variant="link"
                  size="sm"
                  onClick={() => setSearchParams({})}
                >
                  Show all
                </Button>
              </p>
            )}
          </div>
        </section>
        <DataTableSSR
          data={table.rows}
          pageCount={table.pageCount}
          totalRecords={table.totalRecords}
          columns={columns}
          isLoading={isLoading}
          pagination={pagination}
          setPagination={setPagination}
          pageSizeOptions={[5, 10, 20, 30, 50]}
          columnVisibility={columnVisibility}
          setColumnVisibility={setColumnVisibility}
          setSearchText={setSearchText}
          searchPlaceholder="Search name, service or reference"
          toolbar={
            <>
              <StatusFilter
                value={statusFilter}
                onChange={setStatusFilter}
                options={REVIEW_STATUSES}
              />
              <StatusFilter
                value={paymentFilter}
                onChange={setPaymentFilter}
                options={PAYMENT_OPTIONS}
                label="Filter by payment"
                allLabel="All payments"
              />
            </>
          }
        />
      </section>
      <InspectionModal
        open={approvalModal}
        selectedInspection={selectedInspection}
        handleClose={() => setApprovalModal(false)}
      />
    </div>
  );
};

export default InspectionTable;
