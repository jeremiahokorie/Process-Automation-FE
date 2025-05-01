import { useState, useMemo, useEffect } from "react";
import EventFileUpload from "./batch-file-upload";
import { Button } from "@/components/ui/button";
import { DisplayIcon } from "@/components";
import { MessagesSquare } from "lucide-react";
import useMutateBatchUploadShipmentsPickup from "@/api/shipping/use-mutate-bulkpickup";
import { toast } from "sonner";
import {
  ColumnDef,
  PaginationState,
  VisibilityState,
} from "@tanstack/react-table";
import DataTableSSR from "@/components/ui/table/datatable-ssr";
import { getTableStatus } from "@/lib/table-status";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

const initialState = {
  result: {},
  preview: "",
  hasFile: false,
  error: [],
};

const BatchUpload = () => {
  const [uploadData, setUploadData] = useState([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>();
  const [{ pageIndex, pageSize }, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const [isButtonDisabled, setIsButtonDisabled] = useState(false);
  const [buttonTimer, setButtonTimer] = useState(0);

  const pagination = useMemo(() => {
    return {
      pageIndex,
      pageSize,
    };
  }, [pageIndex, pageSize]);

  const [file, setFile] = useState<any>(initialState);
  const resetFile = () => setFile(initialState);
  const { isPending, mutate: batchUploadPickUp } =
    useMutateBatchUploadShipmentsPickup();

  // Effect for countdown timer
  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isButtonDisabled && buttonTimer > 0) {
      interval = setInterval(() => {
        setButtonTimer((prevTimer) => prevTimer - 1);
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isButtonDisabled, buttonTimer]);

  const processForm = (e: any) => {
    e.preventDefault();
    const formData: any = new FormData();
    formData.append("file", file?.result);

    batchUploadPickUp(formData, {
      onSuccess: (res) => {
        console.log({ res });
        setUploadData(res?.data);
        toast.success("Upload successful");

        // Disable button for 30 seconds
        setIsButtonDisabled(true);
        setButtonTimer(30);

        // Re-enable the button after 30 seconds
        setTimeout(() => {
          setIsButtonDisabled(false);
          setButtonTimer(0);
        }, 30000);
      },
      onError: (err: any) => {
        console.log({ err });
        toast.error("Failed", { description: err?.response?.data?.Message });
      },
    });
  };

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
        accessorKey: "itemName",
        header: "Item Name ",
      },
      {
        accessorKey: "pickupLocation",
        header: "Pickup Location",
      },
      {
        accessorKey: "deliveryLocation",
        header: "Delivery Location",
      },
      {
        accessorKey: "weight",
        header: "Weight (KG)",
      },
      {
        accessorKey: "orderNo",
        header: "Order No",
      },
      {
        accessorKey: "uploadStatus",
        header: "Upload Status",
        cell: ({ row }) => {
          const rowStatus = row.getValue("uploadStatus");
          const statusInfo = getTableStatus(rowStatus as any);
          return (
            <Badge variant={statusInfo.variant as any}>
              <div
                className={cn("mr-1 h-2 w-2 rounded-full", statusInfo.bgColor)}
              />
              {statusInfo.title}
            </Badge>
          );
        },
      },
      {
        accessorKey: "comments",
        header: "Comment",
      },
    ],
    [],
  );

  console.log({ uploadData });

  return (
    <section>
      <div className="flex flex-col gap-10 p-4">
        <div className="flex items-center gap-5">
          <DisplayIcon icon={<MessagesSquare size={18} color="black" />} />
          <div>
            <p className="text-lg font-medium">Batch Upload</p>
            <p className="text-sm text-gray-500">Upload multiple delivery</p>
          </div>
        </div>
        <form className="">
          <div className="">
            <EventFileUpload
              resetFile={resetFile}
              file={file}
              setFile={setFile}
            />
          </div>
          <div className="py-3">
            <Button
              className="text-white hover:bg-flame w-1/4"
              type="submit"
              label={
                isButtonDisabled ? `Please wait (${buttonTimer}s)` : "Upload"
              }
              onClick={processForm}
              isLoading={isPending}
              disabled={isButtonDisabled || isPending}
            />
          </div>
        </form>
      </div>
      <section>
        <section className="my-5 flex justify-between">
          <div className="px-5">
            <h4 className="text-base">Monitor and check all upload</h4>
          </div>
        </section>
        <DataTableSSR
          data={uploadData}
          columns={columns}
          pagination={pagination}
          setPagination={setPagination}
          pageSizeOptions={[5, 10, 20, 30, 50]}
          columnVisibility={columnVisibility}
          setColumnVisibility={setColumnVisibility}
        />
      </section>
    </section>
  );
};

export default BatchUpload;
