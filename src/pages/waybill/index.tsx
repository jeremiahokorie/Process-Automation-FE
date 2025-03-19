import { DisplayIcon } from "@/components";
import { MessagesSquare } from "lucide-react";
import FloatingTextField from "@/components/ui/forms/floating-input";
import { Button } from "@/components/ui/button";
import { SubmitHandler, useForm } from "react-hook-form";
import {
  PrintWaybillSchema,
  // PrintWayBillInputs,
} from "@/validations/print-waybill-schema";
import { zodResolver } from "@hookform/resolvers/zod";
import config from "@/@config";

const WayBill = () => {
  const { control, reset, handleSubmit } = useForm<any>({
    resolver: zodResolver(PrintWaybillSchema),
    mode: "onChange",
    defaultValues: {
      wayBillNumber: "",
    },
  });

  const processForm: SubmitHandler<any> = async (data) => {
    console.log({ data });
    const watchWayBill2 = data?.wayBillNumber;
    const printUrl = `${config.wayBillPrintBaseUrl}/GuestReports/PrintSingleWaybill.aspx?WaybillNumber=${watchWayBill2}`;

    const width = 800;
    const height = 900;
    const left = window.screen.width / 2 - width / 2;
    const top = window.screen.height / 2 - height / 2;

    // Check if the device is mobile
    const isMobile =
      /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) ||
      window.innerWidth < 768;

    if (isMobile) {
      // Open in a new tab on mobile
      window.open(printUrl, "_blank");
    } else {
      // Open a popup window on desktop
      window.open(
        printUrl,
        "PrintWaybillWindow",
        `width=${width},height=${height},top=${top},left=${left},resizable=yes,scrollbars=yes`,
      );
      reset();
    }
  };

  // const watchWayBill = watch("wayBillNumber");

  // const handlePrint = () => {
  //   if (watchWayBill === "") return;
  //   const printUrl = `${config.wayBillPrintBaseUrl}/GuestReports/PrintSingleWaybill.aspx?WaybillNumber=${watchWayBill}`;

  //   const width = 800;
  //   const height = 900;
  //   const left = window.screen.width / 2 - width / 2;
  //   const top = window.screen.height / 2 - height / 2;

  //   // Check if the device is mobile
  //   const isMobile =
  //     /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) ||
  //     window.innerWidth < 768;

  //   if (isMobile) {
  //     // Open in a new tab on mobile
  //     window.open(printUrl, "_blank");
  //   } else {
  //     // Open a popup window on desktop
  //     window.open(
  //       printUrl,
  //       "PrintWaybillWindow",
  //       `width=${width},height=${height},top=${top},left=${left},resizable=yes,scrollbars=yes`
  //     );
  //     reset();
  //   }
  // };

  return (
    <section className="p-4">
      <div className="flex items-center gap-5 py-5">
        <DisplayIcon icon={<MessagesSquare size={18} color="black" />} />
        <div>
          <p className="text-lg font-medium">Print Waybill</p>
          <p className="text-sm text-gray-500">This is to print waybill</p>
        </div>
      </div>
      <div>
        <form className="flex gap-6">
          <div className="max-w-md md:pt-4">
            <FloatingTextField
              label="WayBill Number"
              control={control}
              name="wayBillNumber"
            />
          </div>
          <div className="mt-4 md:mt-4">
            <Button
              className="text-white hover:bg-flame md:w-48 py-6"
              type="button"
              label="Print"
              onClick={handleSubmit(processForm)}
              // isLoading={loading}
            />
          </div>
        </form>
      </div>
    </section>
  );
};

export default WayBill;
