import { DisplayIcon } from "@/components";
import { Button } from "@/components/ui/button";
import { DatePickerField } from "@/components/ui/forms";
import {
  merchantShipmentSchema,
  shipmentInputs,
} from "@/validations/merchant-shipment-schema";
import { yupResolver } from "@hookform/resolvers/yup";
import { format } from "date-fns";
import { MessagesSquare } from "lucide-react";
import { useMemo, useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { getMerchantShipment } from "@/api/shipping/use-get-merchant-shipment";
import { toast } from "sonner";
import DataTableSSR from "@/components/ui/table/datatable-ssr";
import {
  ColumnDef,
  PaginationState,
  VisibilityState,
} from "@tanstack/react-table";

const MerchantShipment = () => {
  const [loading, setLoading] = useState(false);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    statusCode: false,
  });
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
  const [shipmentData, setShipmentData] = useState([]);
  const {
    control,
    handleSubmit,
    reset,
    watch,
    // formState: { errors },
  } = useForm<shipmentInputs>({
    resolver: yupResolver(merchantShipmentSchema),
    defaultValues: {
      dateTimeFrom: "",
      dateTimeTo: "",
    },
  });

  const watchStartDate = watch("dateTimeFrom"); //
  const watchEndDate = watch("dateTimeTo"); //

  const processForm: SubmitHandler<shipmentInputs> = async (data) => {
    const formattedData = {
      dateTimeFrom: format(data.dateTimeFrom, "yyyy-MM-dd"),
      dateTimeTo: format(data.dateTimeTo, "yyyy-MM-dd"),
    };

    try {
      setLoading(true);
      const response = await getMerchantShipment({
        requestParams: formattedData,
      });
      if (response.length > 0) {
        toast.success("Successful", { description: "Fetched successfully" });
        setShipmentData(response);
        reset();
      } else
        toast.info("Note", {
          description: "No shipment within the selected date range",
        });
    } catch (error) {
      console.log({ error });
      toast.error("Failed", {
        description: "No shipment within the selected date range",
      });
    } finally {
      setLoading(false);
    }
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
        accessorKey: "orderNo",
        header: "Order No ",
      },
      {
        accessorKey: "waybillNumber",
        header: "Waybill Number",
      },
      {
        accessorKey: "statusDecr",
        header: "Status Description",
      },
      {
        accessorKey: "statusCode",
        header: "Status Code",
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
    ],
    [],
  );

  console.log({ shipmentData });

  return (
    <section className="p-4">
      <div className="flex items-center gap-5 py-5">
        <DisplayIcon icon={<MessagesSquare size={18} color="black" />} />
        <div>
          <p className="text-lg font-medium">Merchant Shipments</p>
          <p className="text-sm text-gray-500">
            This is to get merchant shipment status within a date range
          </p>
        </div>
      </div>
      <div>
        <form action="">
          <div className="flex gap-6">
            <div>
              <DatePickerField
                name="dateTimeFrom"
                label="Start Date"
                allowSameDay
                control={control}
                showYear={false}
                dateFormat="do MMMM, yyyy"
                maxDate={watchEndDate as any}
                excludeDates={
                  watchEndDate && watchEndDate !== watchStartDate
                    ? [watchEndDate as any]
                    : []
                }
              />
            </div>
            <div>
              <DatePickerField
                name="dateTimeTo"
                label="End Date"
                control={control}
                showYear={false}
                dateFormat="do MMMM, yyyy"
                minDate={watchStartDate as any}
                excludeDates={[watchStartDate as any]}
              />
            </div>
            <div className="pt-7 md:-mt-0">
              <Button
                className="text-white hover:bg-flame md:w-48 py-5"
                type="button"
                label="Submit"
                onClick={handleSubmit(processForm)}
                isLoading={loading}
              />
            </div>
          </div>
        </form>
      </div>
      <section className="lg:pt-20 pt-5">
        <section className="my-5 flex justify-between">
          <div className="px-5">
            <h4 className="text-base">
              Monitor and check all merchant shipments
            </h4>
          </div>
        </section>
        <DataTableSSR
          data={shipmentData}
          columns={columns}
          // pageCount={resourceData?.data?.totalPages}
          // totalRecords={resourceData?.data?.totalElements}
          pagination={pagination}
          setPagination={setPagination}
          // isLoading={isLoading}
          // setSearchText={setSearchText}
          pageSizeOptions={[5, 10, 20, 30, 50]}
          columnVisibility={columnVisibility}
          setColumnVisibility={setColumnVisibility}
          // pageSize={10}
        />
      </section>
    </section>
  );
};

export default MerchantShipment;
