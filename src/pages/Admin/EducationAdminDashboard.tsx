import React, { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import DataTableSSR from '@/components/ui/table/datatable-ssr';
import { ColumnDef, PaginationState, VisibilityState } from '@tanstack/react-table';
import { Edit3, FileCheck } from 'lucide-react';
import { useGetEducationSchools, useUpdateEducationStatus, useIssueEducationLicence } from '@/api/education/hooks';
import UpdateStatusModal from './UpdateStatusModal';
import IssueLicenceModal from './IssueLicenceModal';
import { toast } from 'sonner';

const EducationAdminDashboard = () => {
  const { data: response, isLoading } = useGetEducationSchools(pageIndex, pageSize);
  const data = response?.content || [];
  const { mutate: updateStatus, isPending: isUpdating } = useUpdateEducationStatus();
  const { mutate: issueLicence, isPending: isIssuing } = useIssueEducationLicence();

  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>();
  const [{ pageIndex, pageSize }, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const [modalState, setModalState] = useState<{
    type: 'UPDATE_STATUS' | 'ISSUE_LICENCE' | null;
    id: string | null;
    name: string;
  }>({ type: null, id: null, name: '' });

  const pagination = useMemo(() => ({ pageIndex, pageSize }), [pageIndex, pageSize]);

  const columns = useMemo<ColumnDef<any>[]>(
    () => [
      {
        accessorKey: 'serialNumber',
        header: '#',
        cell: ({ row }) => <span className="font-bold">{row.index + 1}</span>,
      },
      { accessorKey: 'name', header: 'School Name' },
      { accessorKey: 'type', header: 'Type' },
      { accessorKey: 'ownerName', header: 'Owner' },
      { accessorKey: 'status', header: 'Status' },
      { accessorKey: 'createdAt', header: 'Submitted' },
      {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => {
          const app = row.original;
          return (
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setModalState({ type: 'UPDATE_STATUS', id: app.id, name: app.name })}
                className="gap-1"
              >
                <Edit3 size={14} /> Update
              </Button>
              {app.status === 'APPROVED' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setModalState({ type: 'ISSUE_LICENCE', id: app.id, name: app.name })}
                  className="gap-1"
                >
                  <FileCheck size={14} /> Issue
                </Button>
              )}
            </div>
          );
        },
      },
    ],
    []
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Education Application Management</h2>
      </div>
      <DataTableSSR
        data={data}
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
      <UpdateStatusModal
        isOpen={modalState.type === 'UPDATE_STATUS'}
        onClose={() => setModalState({ type: null, id: null, name: '' })}
        applicationId={modalState.id}
        applicationName={modalState.name}
        onSuccess={() => {}} // invalidate handled by hook
        mutate={async (params) => await updateStatus.mutateAsync(params)}
        isLoading={isUpdating}
      />
      <IssueLicenceModal
        isOpen={modalState.type === 'ISSUE_LICENCE'}
        onClose={() => setModalState({ type: null, id: null, name: '' })}
        applicationId={modalState.id}
        applicationName={modalState.name}
        onSuccess={() => {}} // invalidate handled by hook
        mutate={async (params) => await issueLicence.mutateAsync(params)}
        isLoading={isIssuing}
      />
    </div>
  );
};

export default EducationAdminDashboard;
