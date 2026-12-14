import { useMemo, useState } from 'react';
import DataTableSSR from '@/components/ui/table/datatable-ssr';
import { ColumnDef, PaginationState, VisibilityState } from '@tanstack/react-table';
import { useGetHealthFacilities } from '@/api/health/hooks';
import ReviewLink from '@/components/payment/review-link';
import PaymentStatusBadge from '@/components/payment/payment-status-badge';

const HealthAdminDashboard = () => {
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>();
  const [{ pageIndex, pageSize }, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const { data: response, isLoading } = useGetHealthFacilities(pageIndex, pageSize);

  const pagination = useMemo(() => ({ pageIndex, pageSize }), [pageIndex, pageSize]);

  const columns = useMemo<ColumnDef<any>[]>(
    () => [
      {
        accessorKey: 'serialNumber',
        header: '#',
        cell: ({ row }) => <span className="font-bold">{row.index + 1}</span>,
      },
      { accessorKey: 'facilityName', header: 'Facility Name' },
      { accessorKey: 'facilityType', header: 'Type' },
      { accessorKey: 'ownerName', header: 'Owner' },
      { accessorKey: 'status', header: 'Status' },
      { accessorKey: 'createdAt', header: 'Submitted' },
      {
        id: 'payment',
        header: 'Payment',
        cell: ({ row }) => <PaymentStatusBadge status={row.original.payment?.paymentStatus} />,
      },
      {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => <ReviewLink payment={row.original.payment} />,
      },
    ],
    []
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Health Application Management</h2>
      </div>
      <DataTableSSR
        data={response?.content || []}
        pageCount={response?.totalPages}
        totalRecords={response?.totalElements}
        columns={columns}
        isLoading={isLoading}
        pagination={pagination}
        setPagination={setPagination}
        pageSizeOptions={[5, 10, 20, 30, 50]}
        columnVisibility={columnVisibility}
        setColumnVisibility={setColumnVisibility}
      />
    </div>
  );
};

export default HealthAdminDashboard;
