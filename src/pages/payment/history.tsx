import { useMemo, useState } from "react";
import {
  ColumnDef,
  PaginationState,
  VisibilityState,
} from "@tanstack/react-table";
import { format } from "date-fns";
import { Link } from "react-router-dom";
import useGetMyPayments from "@/api/payment/use-get-my-payments";
import { Payment, paymentTargetPath } from "@/api/payment/types";
import PaymentStatusBadge from "@/components/payment/payment-status-badge";
import { Button } from "@/components/ui/button";
import DataTableSSR from "@/components/ui/table/datatable-ssr";
import { getErrorMessage } from "@/lib/api-error";
import { nairaFormat } from "@/lib/helpers";

const columns: ColumnDef<Payment>[] = [
  {
    accessorKey: "reference",
    header: "Payment Reference",
    enableHiding: false,
  },
  { accessorKey: "serviceName", header: "Service" },
  {
    accessorKey: "trackingReference",
    header: "Application or notice",
    cell: ({ row }) => (
      <Link
        to={paymentTargetPath(row.original)}
        className="text-blue-600 underline"
      >
        {row.original.trackingReference}
      </Link>
    ),
  },
  {
    accessorKey: "amount",
    header: "Amount",
    cell: ({ row }) => nairaFormat.format(row.original.amount),
  },
  {
    accessorKey: "channel",
    header: "Channel",
    cell: ({ row }) => (
      <span className="capitalize">
        {row.original.channel?.replace(/_/g, " ") ?? "—"}
      </span>
    ),
  },
  {
    accessorKey: "createdAt",
    header: "Date",
    cell: ({ row }) =>
      format(
        new Date(row.original.paidAt ?? row.original.createdAt),
        "do MMMM, yyyy h:mm a",
      ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => <PaymentStatusBadge status={row.original.status} />,
  },
];

const PaymentHistoryPage = () => {
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [{ pageIndex, pageSize }, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const pagination = useMemo(
    () => ({ pageIndex, pageSize }),
    [pageIndex, pageSize],
  );

  const { data, isLoading, error, refetch } = useGetMyPayments({
    page: pageIndex,
    size: pageSize,
  });

  return (
    <div className="p-6">
      <section className="my-5">
        <h2 className="text-2xl font-semibold">My Payments</h2>
        <p className="text-slate-500">
          To pay for an application, open it from{" "}
          <Link to="/tracking" className="text-blue-600 underline">
            My Applications
          </Link>
          .
        </p>
      </section>
      {error && !data ? (
        <div className="flex flex-col items-center space-y-4 py-20 text-center">
          <p className="text-slate-500">{getErrorMessage(error)}</p>
          <Button onClick={() => refetch()}>Try again</Button>
        </div>
      ) : (
        <DataTableSSR
          data={data?.content || []}
          pageCount={data?.totalPages}
          totalRecords={data?.totalElements}
          columns={columns}
          isLoading={isLoading}
          isSearchable={false}
          pagination={pagination}
          setPagination={setPagination}
          pageSizeOptions={[10, 20, 50]}
          columnVisibility={columnVisibility}
          setColumnVisibility={setColumnVisibility}
        />
      )}
    </div>
  );
};

export default PaymentHistoryPage;
