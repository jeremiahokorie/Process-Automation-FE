import React, { useState } from "react";
import {
  Plus,
  Trash2,
  Link as LinkIcon,
  Search,
  DollarSign,
  Hash,
  UserCircle
} from "lucide-react";
import {
  ColumnDef,
  PaginationState,
  VisibilityState,
} from "@tanstack/react-table";
import { useMemo, useState as useReactState } from "react";
import DataTableSSR from "@/components/ui/table/datatable-ssr";
import useGetRevenueHeads from "@/api/revenue/use-get-revenue-heads";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import RevenueHeadModal from "./revenue-head-modal";
import MapMdaModal from "./mda-mapping-modal";
import { useQueryClient } from "@tanstack/react-query";

const RevenueManagementPage = () => {
  const queryClient = useQueryClient();
  const { data: revenueHeads = [], isLoading } = useGetRevenueHeads();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [selectedRevenueHeadId, setSelectedRevenueHeadId] = useState<number | undefined>();

  const handleMapClick = (id: number) => {
    setSelectedRevenueHeadId(id);
    setIsMapOpen(true);
  };

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ["GET_REVENUE_HEADS"] });
  };

  const columns = useMemo<ColumnDef<any>[]>(
    () => [
      {
        accessorKey: "serialNumber",
        header: "#",
        cell: ({ row }: any) => {
          return <span className="font-bold uppercase">{row.index + 1}</span>;
        },
        enableHiding: false,
      },
      {
        accessorKey: "name",
        header: "Name",
      },
      {
        accessorKey: "revenueHeadCode",
        header: "Code",
      },
      {
        accessorKey: "amount",
        header: "Amount",
        cell: ({ row }) => {
          const amount = parseFloat(row.original.amount);
          return new Intl.NumberFormat("en-NG", {
            style: "currency",
            currency: "NGN",
          }).format(amount);
        },
      },
      {
        header: "Actions",
        id: "actions",
        cell: ({ row }) => {
          const head = row.original;
          return (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className="flex items-center gap-1 text-blue-600 hover:text-blue-800"
                onClick={() => handleMapClick(head.id)}
              >
                <LinkIcon className="w-4 h-4" />
                Map to MDA
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-red-600 hover:text-red-800"
                onClick={() => {
                  // Delete logic if needed
                }}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          );
        },
      },
    ],
    []
  );

  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [{ pageIndex, pageSize }, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const pagination = useMemo(() => ({
    pageIndex,
    pageSize,
  }), [pageIndex, pageSize]);

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Revenue Head Management</h1>
          <p className="text-slate-500">Manage revenue sources and map them to MDAs.</p>
        </div>
        <Button
          onClick={() => setIsCreateOpen(true)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white"
        >
          <Plus className="w-4 h-4" />
          Add New Revenue Head
        </Button>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Revenue Heads List</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTableSSR
            data={revenueHeads}
            columns={columns}
            isLoading={isLoading}
            pagination={pagination}
            setPagination={setPagination}
            pageSizeOptions={[10, 20, 50]}
            columnVisibility={columnVisibility}
            setColumnVisibility={setColumnVisibility}
          />
        </CardContent>
      </Card>

      <RevenueHeadModal
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        onSuccess={handleRefresh}
      />
      <MapMdaModal
        open={isMapOpen}
        onOpenChange={setIsMapOpen}
        selectedRevenueHeadId={selectedRevenueHeadId}
        onSuccess={handleRefresh}
      />
    </div>
  );
};

export default RevenueManagementPage;
