import DataTableSSR from "@/components/ui/table/datatable-ssr";
import {
  ColumnDef,
  PaginationState,
  VisibilityState,
} from "@tanstack/react-table";
import { useMemo, useState } from "react";
import { format } from "date-fns";
import useGetAllocations from "@/api/land/use-get-allocations";
import { ApprovalStatus } from "@/lib/constants";

const StatutoryTable = () => {
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    administrativeCharges: false,
    passportPhotos: false,
    processingFees: false,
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

  console.log({ data });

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
        accessorKey: "passportPhotos",
        header: "Passport Photos",
      },
      {
        accessorKey: "taxClearances",
        header: "Tax Clearances",
      },
      {
        accessorKey: "declarationOfAge",
        header: "Declaration Of Age",
      },
      {
        accessorKey: "administrativeCharges",
        header: "Administrative Charges",
      },
      {
        accessorKey: "processingFees",
        header: "Processing Fees",
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) =>
          row.original.status === ApprovalStatus.approved ? (
            <span style={{ color: "#38AF6B" }}>APPROVED</span>
          ) : row.original.status === ApprovalStatus.pending ? (
            <span style={{ color: "#FFD700" }}>PENDING</span>
          ) : (
            ""
          ),
      },
      {
        accessorKey: "createdAt",
        header: "Created Date",
        cell: ({ row }) => {
          const { createdAt } = row?.original as any;
          return format(createdAt, "do MMMM, yyyy");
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
            <h2 className="text-2xl font-semibold">
              Manage all Statutory Allocation
            </h2>
          </div>
        </section>
        <DataTableSSR
          data={data || []}
          columns={columns}
          pageCount={20}
          totalRecords={12}
          pagination={pagination}
          isLoading={isLoading}
          setPagination={setPagination}
          pageSizeOptions={[5, 10, 20, 30, 50]}
          columnVisibility={columnVisibility}
          setColumnVisibility={setColumnVisibility}
        />
      </section>
    </div>
  );
};

export default StatutoryTable;
