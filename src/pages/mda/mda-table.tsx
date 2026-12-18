/* eslint-disable @typescript-eslint/no-explicit-any */
import { Button } from "@/components/ui/button";
import DataTableSSR from "@/components/ui/table/datatable-ssr";
import {
  ColumnDef,
  PaginationState,
  VisibilityState,
} from "@tanstack/react-table";
import { useQueryClient } from "@tanstack/react-query";
import { CirclePlus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import useGlobalProvider from "@/hooks/use-global-provider";
import useAccess from "@/hooks/use-access";
import { EntityType } from "@/types/enum";
import useGetMDA from "@/api/mda/use-get-mda";
import useDeleteMda from "@/api/mda/use-delete-mda";
import QueryKeys from "@/api/query-keys";
import DeleteAlert from "@/components/ui/alert-dialog/delete-alert";
import { getErrorMessage } from "@/lib/api-error";
import { toast } from "sonner";

type Mda = { id: number; name: string };

const MDATable = () => {
  const { onModalOpen } = useGlobalProvider();
  const { can } = useAccess();
  const canDelete = can("MDA_D");
  const queryClient = useQueryClient();
  const [mdaToDelete, setMdaToDelete] = useState<Mda>();
  const { mutate: deleteMda, isPending, error, reset } = useDeleteMda();

  const closeDelete = () => {
    setMdaToDelete(undefined);
    reset();
  };
  const handleDelete = () => {
    if (!mdaToDelete) return;
    deleteMda(mdaToDelete.id, {
      onSuccess: () => {
        toast.success(`${mdaToDelete.name} was deleted`);
        queryClient.invalidateQueries({ queryKey: [QueryKeys.GET_MDA] });
        closeDelete();
      },
    });
  };
  const { data, isLoading } = useGetMDA();

  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>();
  const [{ pageIndex, pageSize }, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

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
        accessorKey: "name",
        header: "MDA Name ",
      },
      {
        accessorKey: "code",
        header: "MDA Code",
      },
      ...(canDelete
        ? [
            {
              id: "action",
              header: "",
              cell: ({ row }) => (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 rounded-full"
                  title="Delete"
                  aria-label={`Delete ${row.original.name}`}
                  onClick={() => setMdaToDelete(row.original)}
                >
                  <Trash2 size={18} className="text-red-600" />
                </Button>
              ),
            } satisfies ColumnDef<any>,
          ]
        : []),
    ],
    [canDelete],
  );

  return (
    <div>
      <section>
        <section className="my-5 flex justify-between">
          <div>
            <h2 className="text-2xl font-semibold">Manage all MDA's</h2>
          </div>

          <div className="flex gap-3">
            {can("MDA_W") && (
              <Button
                type="button"
                className="group flex items-center gap-2 active:bg-blue-200"
                onClick={() => onModalOpen(EntityType.MDA)}
                variant="outline"
                size="lg"
                label="New MDA"
                icon={CirclePlus}
              />
            )}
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
      <DeleteAlert
        open={!!mdaToDelete}
        title="Delete ministry"
        description={`${mdaToDelete?.name ?? "This ministry"} will be removed from the portal. This cannot be undone.`}
        error={
          error
            ? getErrorMessage(error, "Could not delete this ministry.")
            : undefined
        }
        isPending={isPending}
        handleClose={closeDelete}
        handleDelete={handleDelete}
      />
    </div>
  );
};

export default MDATable;
