import DataTableSSR from "@/components/ui/table/datatable-ssr";
import { ColumnDef, VisibilityState } from "@tanstack/react-table";
import { useMemo, useState } from "react";
import useGetBusiness from "@/api/business/use-get-business";
import { FileText } from "lucide-react";
import { ApprovalStatus } from "@/lib/constants";
import ReviewLink from "@/components/payment/review-link";
import PaymentStatusBadge from "@/components/payment/payment-status-badge";
import useViewPermit from "@/hooks/use-view-permit";
import useFilteredList from "@/hooks/use-filtered-list";
import useTableFilters from "@/hooks/use-table-filters";
import StatusText from "@/components/ui/table/status-text";
import BusinessFilters from "./business-filters";
import {
  BUSINESS_FILTER_BY,
  BUSINESS_SEARCH_FIELDS,
  formatCategory,
  formatLocation,
} from "./business-location";

const RegisteredBusinessTable = () => {
  const { viewPermit } = useViewPermit();

  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    businessNumber: false,
  });

  const filters = useTableFilters({
    fields: BUSINESS_SEARCH_FIELDS,
    filterBy: BUSINESS_FILTER_BY,
  });
  const { pageIndex, pageSize, offset } = filters;

  // The API cannot filter businesses, so a filter loads every record once.
  const { isLoading, ...table } = useFilteredList<any>(useGetBusiness, {
    pageIndex,
    pageSize,
    keep: filters.keep,
    isFiltering: filters.hasStatus || filters.hasFilter || filters.hasSearch,
  });

  const columns = useMemo<ColumnDef<any>[]>(
    () => [
      {
        accessorKey: "serialNumber",
        header: "#",
        cell: ({ row }: any) => {
          const serialNumber = offset + row.index + 1;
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
        id: "category",
        header: "Category",
        cell: ({ row }) => formatCategory(row.original),
      },
      {
        id: "location",
        header: "Location",
        cell: ({ row }) => formatLocation(row.original),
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
        cell: ({ row }) => <StatusText status={row.original.status} />,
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
    // viewPermit is a new function on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [offset],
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
          data={table.rows}
          pageCount={table.pageCount}
          totalRecords={table.totalRecords}
          columns={columns}
          isLoading={isLoading}
          pagination={filters.pagination}
          setPagination={filters.setPagination}
          pageSizeOptions={[5, 10, 20, 30, 50]}
          columnVisibility={columnVisibility}
          setColumnVisibility={setColumnVisibility}
          setSearchText={filters.setSearch}
          searchPlaceholder="Search name, owner, category, place or number"
          toolbar={
            <BusinessFilters
              filter={filters.filter}
              setFilter={filters.setFilter}
              status={filters.status}
              setStatus={filters.setStatus}
            />
          }
        />
      </section>
    </div>
  );
};

export default RegisteredBusinessTable;
