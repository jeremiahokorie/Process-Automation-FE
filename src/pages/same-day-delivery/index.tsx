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
// import { RequestMethod } from "@/types/enum";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import steps from "./steps";
import DeliverySenderInformation from "./same-sender-information";
import DeliveryRecipientInfo from "./same-recipient-info";
import DeliveryPackageInfo from "./same-package-info";
import DeliveryReviewInformation from "./same-review-information";
import SuccessPage from "../merchant-operations/create-new-order/success-page";
import { sameDaySchema, Inputs } from "@/validations/same-day-schema";
import SummaryAlertSameDay from "@/components/ui/alert-dialog/summary-same-alert";
import useMutateSameDayDelivery from "@/api/shipping/use-mutate-same-day-delivery";
import config from "@/@config";
// import useGetMerchantInfo from "@/api/shipping/use-get-merchant-info";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

type FieldName = keyof Inputs;

const initialValues = {
  senderName: "",
  senderPhone: "",
  senderEmail: "",
  senderAddress: "",

  recipientName: "",
  recipientEmail: "",
  recipientAddress: "",
  recipientPhone: "",

  itemDescription: "",
  weight: "",
  itemName: "",
  declaredValue: 0,
  insureShipment: "",
};

const SameDayDelivery = () => {
  const navigate = useNavigate();
  const [calculatedFee, setCalculatedFee] = useState({});
  const [activeStep, setActiveStep] = useState(1);
  const beforeLastStep = activeStep === steps.length - 1;
  const isLastStep = activeStep === steps.length;
  const [alert, setAlert] = useState(false);
  const [summary, setSummary] = useState(false);
  const [successDetails, setSuccessDetails] = useState({});
  const [getWayBill, setGetWayBill] = useState("");
  const [showTimeCheckModal, setShowTimeCheckModal] = useState(false);

  // const { data: merchantInfo } = useGetMerchantInfo();
  const { isPending, mutate: createSameDayDelivery } =
    useMutateSameDayDelivery();

  // console.log({ merchantInfo });

  const methods = useForm<any>({
    resolver: yupResolver(sameDaySchema),
    mode: "onChange",
    defaultValues: initialValues,
  });

  const { trigger } = methods;

  useEffect(() => {
    const currentTime = new Date();
    const currentHour = currentTime.getHours();
    const isPastThreePM = currentHour >= 15; // 15 is 3PM in 24-hour format

    if (isPastThreePM) {
      setShowTimeCheckModal(true);
    }
  }, []);

  // Handle cancel button in time check modal
  const handleTimeCheckCancel = () => {
    setShowTimeCheckModal(false);
    navigate(-1); // Go back to previous page
  };

  // Handle OK button in time check modal
  const handleTimeCheckConfirm = () => {
    setShowTimeCheckModal(false);
    // Allow user to continue with the form
  };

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
    const formattedData = {
      ...data,
      declaredValue: data?.insureShipment === "No" ? 0 : data?.declaredValue,
    };

    console.log({ formattedData });

    createSameDayDelivery(formattedData, {
      onSuccess: (res) => {
        if (res?.data?.totalAmount > 0) {
          toast.success("Successful", {
            description: res?.data?.message,
          });
          setSummary(true);
          setAlert(false);
          setSuccessDetails(res.data);
          setGetWayBill(res?.data?.waybillNumber);
          // window.location.href = res?.data?.authorizationUrl;  //validate which one you should consider 1. same tab, 2. new tab. 3. Popup window
          // window.open(res?.data.authorizationUrl, "_blank");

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
        } else toast.error("Failed", { description: res?.data?.comment });
      },
      onError: (err: any) => {
        toast.error("Failed", { description: err?.data?.transStatusDetails });
      },
    });
  };

  // PRINT WAYBILL  printWaybillByWayBillNumber
  const handlePrint = () => {
    const printUrl = `${config.wayBillPrintBaseUrl}/GuestReports/PrintSingleWaybill.aspx?WaybillNumber=${getWayBill}`;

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

    if (steps.length === 1) {
      console.log("I am here now");
    }

    if (beforeLastStep) {
      setAlert(true);
    }
  };

  const prevStep = useCallback(() => {
    if (activeStep === 1) return;
    setActiveStep(activeStep - 1);
  }, [activeStep]);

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
                Create same day delivery order{" "}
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
            // secongToLastStep={secongToLastStep}
            isLastStep={isLastStep}
            // triggerAlert={triggerAlert}
          />
        </div>
      </div>

      {/* Time Check Modal */}
      <AlertDialog
        open={showTimeCheckModal}
        onOpenChange={setShowTimeCheckModal}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-center">
              Same Day Delivery Not Available
            </AlertDialogTitle>
            <AlertDialogDescription className="text-center">
              Same day delivery orders are only available before 3PM. Any order
              placed now will be processed for next-day delivery. Do you want to
              continue?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleTimeCheckCancel}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleTimeCheckConfirm}
              className="bg-flame text-white hover:bg-flame"
            >
              OK
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <ConfirmAlert
        open={alert}
        handleSubmit={methods.handleSubmit(processForm)}
        handleClose={() => setAlert(false)}
        isPending={isPending}
      />
      <SummaryAlertSameDay
        handlePrint={handlePrint}
        open={summary}
        handleClose={() => navigate("/")}
        reload={() => window.location.reload()}
        successDetails={successDetails}
      />
    </>
  );
};

export default SameDayDelivery;
