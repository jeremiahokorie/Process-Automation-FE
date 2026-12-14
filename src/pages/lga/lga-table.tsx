/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useMemo, useState } from "react";
import {
  ColumnDef,
  PaginationState,
  VisibilityState,
} from "@tanstack/react-table";
import { CirclePlus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

import DataTableSSR from "@/components/ui/table/datatable-ssr";
import { Button } from "@/components/ui/button";
import useGlobalProvider from "@/hooks/use-global-provider";
import { EntityType, RequestMethod } from "@/types/enum";
import QueryKeys from "@/api/query-keys";

import useGetLocalGovernments from "@/api/lga/use-get-local-governments";
import useGetLgaWards from "@/api/lga/use-get-lga-wards";
import useMutateWard from "@/api/lga/use-mutate-ward";

const LgaTable = () => {
  const queryClient = useQueryClient();
  const { onModalOpen } = useGlobalProvider();
  const [selectedLgaId, setSelectedLgaId] = useState<string>("");
  const { data: lgaData, isLoading: isLgaLoading } = useGetLocalGovernments();
  const { data: wardsData, isLoading: isWardsLoading } =
    useGetLgaWards(selectedLgaId);
  const { mutate: mutateWard, isPending } = useMutateWard();

  useEffect(() => {
    if (lgaData && lgaData.length > 0 && !selectedLgaId) {
      setSelectedLgaId(lgaData[0].id);
    }
  }, [lgaData, selectedLgaId]);

  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>();
  const [{ pageIndex, pageSize }, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const pagination = useMemo(
    () => ({ pageIndex, pageSize }),
    [pageIndex, pageSize],
  );

  const lgas = Array.isArray(lgaData) ? lgaData : [];
  const lgaOptions = lgas.map((lga: any) => ({
    label: lga?.name,
    value: lga?.id,
  }));

  const wards = Array.isArray(wardsData) ? wardsData : [];

  const updateWard = (wardId: string) => {
    const newName = window.prompt("Enter new ward name");
    if (!newName) return;

    mutateWard(
      {
        wardId,
        requestMethod: RequestMethod.PUT,
        requestPayload: { name: newName },
      },
      {
        onSuccess: (res: any) => {
          toast.success("Ward Updated", {
            description: res?.data?.message ?? "Ward updated successfully",
          });
          queryClient.invalidateQueries({
            queryKey: [QueryKeys.GET_LOCAL_GOVERNMENTS],
          });
        },
        onError: (err: any) => {
          toast.error(err?.response?.data?.message ?? "Failed to update ward");
        },
      },
    );
  };

  const removeWard = (wardId: string) => {
    const shouldDelete = window.confirm(
      "Are you sure you want to remove this ward?",
    );
    if (!shouldDelete) return;

    mutateWard(
      {
        wardId,
        requestMethod: RequestMethod.PATCH,
      },
      {
        onSuccess: (res: any) => {
          toast.success("Ward Removed", {
            description: res?.data?.message ?? "Ward removed successfully",
          });
          queryClient.invalidateQueries({
            queryKey: [QueryKeys.GET_LOCAL_GOVERNMENTS],
          });
        },
        onError: (err: any) => {
          toast.error(err?.response?.data?.message ?? "Failed to remove ward");
        },
      },
    );
  };

  const columns = useMemo<ColumnDef<any>[]>(
    () => [
      {
        accessorKey: "serialNumber",
        header: "#",
        cell: ({ row }: any) => (
          <span className="font-bold uppercase">{row.index + 1}</span>
        ),
        enableHiding: false,
      },
      {
        accessorKey: "name",
        header: "Ward Name",
      },
      {
        accessorKey: "localGovernmentName",
        header: "LGA",
      },
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }: any) => {
          const ward = row.original;
          return (
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                icon={Pencil}
                label="Edit"
                onClick={() => updateWard(ward?.id)}
                disabled={isPending}
              />
              <Button
                type="button"
                size="sm"
                variant="destructive"
                icon={Trash2}
                label="Delete"
                onClick={() => removeWard(ward?.id)}
                disabled={isPending}
              />
            </div>
          );
        },
      },
    ],
    [isPending],
  );

  return (
    <section className="my-5">
      <section className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">Manage LGA and Wards</h2>
          <p className="text-sm text-muted-foreground">
            View LGAs, see all wards, and update/remove wards.
          </p>
        </div>

        <div className="flex gap-3">
          <select
            className="h-10 rounded-md border border-input bg-background px-3 text-sm"
            value={selectedLgaId}
            onChange={(e) => setSelectedLgaId(e.target.value)}
          >
            <option value="">Select LGA to view wards</option>
            {lgaOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <Button
            type="button"
            className="group flex items-center gap-2 active:bg-blue-200"
            onClick={() => onModalOpen(EntityType.LGA_WARD)}
            variant="outline"
            size="lg"
            label="New LGA"
            icon={CirclePlus}
          />
        </div>
      </section>

      <DataTableSSR
        data={wards}
        pageCount={1}
        totalRecords={wards?.length || 0}
        columns={columns}
        isLoading={isLgaLoading || isWardsLoading}
        pagination={pagination}
        setPagination={setPagination}
        pageSizeOptions={[5, 10, 20, 30, 50]}
        columnVisibility={columnVisibility}
        setColumnVisibility={setColumnVisibility}
      />
    </section>
  );
};

export default LgaTable;
