import { useMemo, useState } from "react";
import {
  ColumnDef,
  PaginationState,
  VisibilityState,
} from "@tanstack/react-table";
// import { CirclePlus, SquarePen } from "lucide-react";
import DataTableSSR from "@/components/ui/table/datatable-ssr";
import useGetMerchantShipmentStatus from "@/api/dashboard/use-get-merchant-shipment";
import { format } from "date-fns";

// import { useGetDummyMembers } from "@/api/members/use-get-members";

export default function MerchantShipmentStatusTable() {
  //   const [searchText, setSearchText] = useState("");
  //   const { onModalOpen, onEdit } = useGlobalProvider();
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>();
  const [{ pageIndex, pageSize }, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const { data: shipmentData, isLoading } = useGetMerchantShipmentStatus();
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
        accessorKey: "merchantName",
        header: "Merchant Name",
        cell: ({ row }) => <span>{row.original.merchantName || "N/A"}</span>,
      },
      {
        accessorKey: "origin",
        header: "Origin",
        cell: ({ row }) => <span>{row.original.origin || "N/A"}</span>,
      },
      {
        accessorKey: "destination",
        header: "Destination",
        cell: ({ row }) => <span>{row.original.destination || "N/A"}</span>,
      },
      {
        accessorKey: "orderNo",
        header: "Order No",
        cell: ({ row }) => <span>{row.original.orderNo || "N/A"}</span>,
      },
      {
        accessorKey: "waybillNumber",
        header: "WayBill Number",
        cell: ({ row }) => <span>{row.original.waybillNumber || "N/A"}</span>,
      },
      {
        accessorKey: "statusDate",
        header: "Status Date",
        cell: ({ row }) => (
          <span>
            {format(row.original.statusDate, "yyyy-MM-dd: HH:mm") || "N/A"}
          </span>
        ),
      },
      {
        accessorKey: "currentStatus",
        header: "Current Status",
        cell: ({ row }) => <span>{row.original.currentStatus || "N/A"}</span>,
      },
    ],
    [],
  );

  return (
    <section>
      <DataTableSSR
        data={shipmentData || []}
        columns={columns}
        header={true}
        // pageCount={resourceData?.data?.totalPages}
        // totalRecords={resourceData?.data?.totalElements}
        pagination={pagination}
        setPagination={setPagination}
        isLoading={isLoading}
        // setSearchText={setSearchText}
        pageSizeOptions={[5, 10, 20, 30, 50]}
        columnVisibility={columnVisibility}
        setColumnVisibility={setColumnVisibility}
        // pageSize={10}
      />
    </section>
  );
}
