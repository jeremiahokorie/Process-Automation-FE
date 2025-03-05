import { useCallback, useEffect, useState } from "react";
import {
  FormProvider,
  SubmitHandler,
  useForm,
  // useFormContext,
} from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { Inputs, shipping } from "@/validations/shipping-schema";
import SenderInformation from "./sender-information";
import RecipientInfo from "./recipient-info";
import PackageInfo from "./package-info";
import SuccessPage from "./success-page";
import steps from "./steps";
import ConfirmAlert from "@/components/ui/alert-dialog/confirm-alert";
import Sidebar from "@/components/form-stepper/sidebar";
import StepperControl from "@/components/form-stepper/stepper-control";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import ReviewInformation from "./review-information";
import { DisplayIcon } from "@/components";
import { MessagesSquare } from "lucide-react";
import useMutateDeliveryPickup from "@/api/shipping/use-mutate-pickup-delivery";
// import { RequestMethod } from "@/types/enum";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import SummaryAlert from "@/components/ui/alert-dialog/summary-alert";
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

  description: "",
  weight: "",
  paymentType: "Prepaid",
  deliveryType: "Normal Delivery",
  orderNo: "",
  pickupType: "1",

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

const Shipping = () => {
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
  const { isPending, mutate: createDeliveryPickup } = useMutateDeliveryPickup();

  // console.log({ merchantInfo });

  const methods = useForm<any>({
    resolver: yupResolver(shipping),
    mode: "onChange",
    defaultValues: initialValues,
  });

  const { trigger } = methods;

  const RenderStep = useCallback(() => {
    switch (activeStep) {
      case 1:
        return <SenderInformation />;
      case 2:
        return <RecipientInfo />;
      case 3:
        return (
          <PackageInfo
            setCalculatedFee={setCalculatedFee}
            calculatedFee={calculatedFee}
          />
        );
      case 4:
        return <ReviewInformation calculatedFee={calculatedFee} />;
      case 6:
        return <SuccessPage setActiveStep={setActiveStep} />;
      default:
        return null;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeStep, setActiveStep]);

  const processForm: SubmitHandler<any> = async (data) => {
    const { pickupType, ...remainData } = data;
    console.log(pickupType);

    const formattedData = {
      ...remainData,
      senderCity: remainData?.senderCity?.value,
      senderTownID: String(remainData?.senderTownID?.value),
      recipientCity: remainData?.recipientCity?.value,
      recipientTownID: String(remainData?.recipientTownID?.value),
      pickupType: "1",
    };

    createDeliveryPickup(formattedData, {
      onSuccess: (res) => {
        if (res?.data?.transStatus === "Successful") {
          toast.success("Successful", {
            description: res?.data?.transStatusDetails,
          });
          setSummary(true);
          setAlert(false);
          setSuccessDetails(res.data);
          setGetWayBill(res?.data?.waybillNumber);
          // navigate("/dashboard");
        } else if (res?.data?.transStatus === "Failed") {
          toast.error("Failed", { description: res?.data?.transStatusDetails });
        }
      },
      onError: (err: any) => {
        toast.error("Failed", { description: err?.data?.transStatusDetails });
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

    // Open a new popup window

    // window.open(printUrl, "_blank");
    window.open(
      printUrl,
      "PrintWaybillWindow",
      `width=${width},height=${height},top=${top},left=${left},resizable=yes,scrollbars=yes`,
    );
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

  return (
    <>
      <div>
        <div className="w-full">
          <div className="flex items-center gap-5 py-5">
            <DisplayIcon icon={<MessagesSquare size={18} color="black" />} />
            <div>
              <p className="text-lg font-medium">Create New Order</p>
              <p className="text-sm text-gray-500">
                Create new order for delivery{" "}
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
      <SummaryAlert
        open={summary}
        handlePrint={handlePrint}
        handleClose={() => navigate("/dashboard")}
        reload={() => window.location.reload()}
        successDetails={successDetails}
      />
    </>
  );
};

export default Shipping;
