import { useCallback, useEffect, useState } from "react";
import {
  FormProvider,
  SubmitHandler,
  useForm,
  // useFormContext,
} from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";

import ConfirmAlert from "@/components/ui/alert-dialog/confirm-alert";
import Sidebar from "@/components/form-stepper/sidebar";
import StepperControl from "@/components/form-stepper/stepper-control";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

import { DisplayIcon } from "@/components";
import { MessagesSquare } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import steps from "./steps";
import DeliverySenderInformation from "./delivery-sender-information";
import DeliveryRecipientInfo from "./delivery-recipient-info";
import DeliveryPackageInfo from "./delivery-package-info";
import DeliveryReviewInformation from "./delivery-review-information";
import SuccessPage from "../merchant-operations/create-new-order/success-page";
import { nationWideSchema, Inputs } from "@/validations/nation-wide-schema";
import useMutateNextDayDelivery from "@/api/shipping/use-mutate-nation-delivery";
import SummaryAlertNextDay from "@/components/ui/alert-dialog/summary-next-day";
import config from "@/@config";
// import useGetMerchantInfo from "@/api/shipping/use-get-merchant-info";

type FieldName = keyof Inputs;

const initialValues = {
  senderName: "",
  senderPhone: "",
  senderEmail: "",
  senderCity: {},
  senderAddress: "",
  senderTownID: {},
  // pickup: "",

  recipientName: "",
  recipientEmail: "",
  recipientAddress: "",
  recipientCity: {},
  recipientPhone: "",
  recipientTownID: {},
  // pickup2: "",

  itemDescription: "",
  weight: "",
  declaredValue: 0.0,
  insure: "",
  promoCode: "",
  orderNo: "",

  pickupType: "1",
  paymentType: "Prepaid",
  deliveryType: "Normal Delivery",

  shipmentItems: [
    {
      itemName: "",
      itemUnitCost: 0,
      itemQuantity: 0,
      itemColour: "",
      itemSize: "",
    },
  ],
};

const NationWideDelivery = () => {
  const navigate = useNavigate();
  // const getValues = useFormContext()?.getValues();
  const [calculatedFee, setCalculatedFee] = useState({});
  const [activeStep, setActiveStep] = useState(1);
  const beforeLastStep = activeStep === steps.length - 1;
  // const secongToLastStep = activeStep === steps.length - 2;
  // const handleNext = () =>
  //   setActiveStep((prevActiveStep) => prevActiveStep + 1);
  const isLastStep = activeStep === steps.length;
  const [alert, setAlert] = useState(false);
  const [summary, setSummary] = useState(false);
  const [successDetails, setSuccessDetails] = useState({});
  const [getWayBill, setGetWayBill] = useState("");

  // const { data: merchantInfo } = useGetMerchantInfo();
  const { isPending, mutate: createNextDeliveryPickup } =
    useMutateNextDayDelivery();

  // console.log({ merchantInfo });

  const methods = useForm<any>({
    resolver: yupResolver(nationWideSchema),
    mode: "onChange",
    defaultValues: initialValues,
  });

  const { trigger } = methods;

  const RenderStep = useCallback(() => {
    switch (activeStep) {
      case 1:
        return <DeliverySenderInformation />;
      case 2:
        return <DeliveryRecipientInfo />;
      case 3:
        return (
          <DeliveryPackageInfo
            setCalculatedFee={setCalculatedFee}
            calculatedFee={calculatedFee}
          />
        );
      case 4:
        return <DeliveryReviewInformation calculatedFee={calculatedFee} />;
      case 6:
        return <SuccessPage setActiveStep={setActiveStep} />;
      default:
        return null;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeStep, setActiveStep]);

  const processForm: SubmitHandler<any> = async (data) => {
    console.log({ data });

    const { pickupType, ...remainData } = data;
    console.log(pickupType);

    const formattedData = {
      ...remainData,
      senderCity: remainData?.senderCity?.value,
      senderTownID: String(remainData?.senderTownID?.value),
      recipientCity: remainData?.recipientCity?.value,
      recipientTownID: String(remainData?.recipientTownID?.value),
      declaredValue:
        remainData?.insure === "No" ? 0.0 : remainData?.declaredValue,
      pickupType: "1",
    };

    console.log({ formattedData });

    createNextDeliveryPickup(formattedData, {
      onSuccess: (res) => {
        console.log("next day response", res);

        if (res?.data?.totalAmount > 0) {
          toast.success("Successful", {
            description: res?.data?.transStatusDetails,
          });
          setSummary(true);
          setAlert(false);
          setSuccessDetails(res?.data);
          setGetWayBill(res?.data?.waybillNumber);
          const width = 600;
          const height = 700;
          const left = window.screen.width / 2 - width / 2;
          const top = window.screen.height / 2 - height / 2;

          window.open(
            res?.data?.authorizationUrl,
            "PaymentWindow",
            `width=${width},height=${height},top=${top},left=${left},resizable=yes,scrollbars=yes`,
          );

          // navigate("/dashboard");
        } else if (res?.data?.transStatus === "Failed") {
          toast.error("Failed", { description: res?.data?.transStatusDetails });
        }
      },
      onError: (err: any) => {
        console.log("next day error", err);

        toast.error("Failed", { description: err?.response?.data?.Message });
      },
    });
  };

  // PRINT WAYBILL  printWaybillByWayBillNumber
  const handlePrint = () => {
    // Construct the URL for the waybill PDF
    // const printUrl = `${config.wayBillPrintBaseUrl}?WaybillNumber=${waybillNumber}`;
    const printUrl = `${config.wayBillPrintBaseUrl}/GuestReports/PrintSingleWaybill.aspx?WaybillNumber=${getWayBill}`;

    // Define popup window size and position
    const width = 800;
    const height = 900;
    const left = window.screen.width / 2 - width / 2;
    const top = window.screen.height / 2 - height / 2;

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
    }
  };

  const nextStep = async () => {
    const { fields } = steps[activeStep - 1];
    const output = await trigger(fields as FieldName[], { shouldFocus: true });
    if (!output) return;

    if (activeStep < steps.length - 1) {
      setActiveStep((prevStep: any) => prevStep + 1);
      return;
    }

    // if (secongToLastStep) {
    //   setAlert(true);
    // }

    if (beforeLastStep) {
      setAlert(true);
    }
  };

  const prevStep = useCallback(() => {
    if (activeStep === 1) return;
    setActiveStep(activeStep - 1);
  }, [activeStep]);

  // const newShipment = () => {
  //   setSummary(false);
  //   reset();
  //   // setActiveStep(1);
  // };

  useEffect(() => {
    if (!open) methods.reset({ ...initialValues });
  }, [methods]);

  console.log({ successDetails });

  return (
    <>
      <div>
        <div className="w-full">
          <div className="flex items-center gap-5 py-5">
            <DisplayIcon icon={<MessagesSquare size={18} color="black" />} />
            <div>
              <p className="text-lg font-medium">Create New Order</p>
              <p className="text-sm text-gray-500">
                Create nation wide delivery order{" "}
              </p>
            </div>
          </div>
          {/* <MobileSidebar activeStep={activeStep} /> */}
          {/* <main className="bg-white text-foreground h-auto w-full max-w-7xl flex gap-0 rounded-sm flex-col md:flex-row "> */}
          <main className="lg:flex">
            <Sidebar activeStep={activeStep} steps={steps} />
            <div className="flex-1 pt-10 pb-6">
              <ScrollArea
                className={cn(
                  "h-auto w-auto scrollbar-thin scrollbar-track-green-700 scrollbar-thumb-green-200",
                )}
              >
                <div className="px-5">
                  <FormProvider {...methods}>
                    <RenderStep />
                  </FormProvider>
                </div>
                <ScrollBar orientation="horizontal" />
              </ScrollArea>
            </div>
          </main>
          <StepperControl
            activeStep={activeStep}
            prevStep={prevStep}
            nextStep={nextStep}
            beforeLastStep={beforeLastStep}
            isLastStep={isLastStep}
            // triggerAlert={triggerAlert}
          />
        </div>
      </div>
      <ConfirmAlert
        open={alert}
        handleSubmit={methods.handleSubmit(processForm)}
        handleClose={() => setAlert(false)}
        isPending={isPending}
      />
      <SummaryAlertNextDay
        open={summary}
        handlePrint={handlePrint}
        handleClose={() => navigate("/")}
        reload={() => window.location.reload()}
        successDetails={successDetails}
      />
    </>
  );
};

export default NationWideDelivery;
