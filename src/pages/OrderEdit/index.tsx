import { getOrderByWayBillNumber } from "@/api/shipping/use-get-order-edit";
import { DisplayIcon } from "@/components";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/forms";
import { EditOrderInputs, EditOrderSchema } from "@/validations/order-edit";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, MessagesSquare } from "lucide-react";
import { useCallback, useState } from "react";
import { FormProvider, SubmitHandler, useForm } from "react-hook-form";
import steps from "../merchant-operations/create-new-order/steps";
import { yupResolver } from "@hookform/resolvers/yup";
import EditSenderInformation from "./edit-sender-information";
import Sidebar from "@/components/form-stepper/sidebar";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import StepperControl from "@/components/form-stepper/stepper-control";
import { cn } from "@/lib/utils";
import { editshipping } from "@/validations/edit-order-schema";
import EditRecipientInfo from "./edit-recipient-info";
import ReviewInformation from "../merchant-operations/create-new-order/review-information";
import SuccessPage from "../merchant-operations/create-new-order/success-page";
import ConfirmAlert from "@/components/ui/alert-dialog/confirm-alert";
import SummaryAlert from "@/components/ui/alert-dialog/summary-alert";
import EditPackageInfo from "./edit-package-info";
import useMutateEditPickup from "@/api/shipping/use-mutate-edit-pickup";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

const OrderEdit = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [orderResponse, setOrderResponse] = useState({}) as any;
  const [showStepper, setShowStepper] = useState(false);
  const [activeStep, setActiveStep] = useState(1);
  const [calculatedFee, setCalculatedFee] = useState({});
  const beforeLastStep = activeStep === steps.length - 1;
  const secongToLastStep = activeStep === steps.length - 2;
  // const handleNext = () =>
  //   setActiveStep((prevActiveStep) => prevActiveStep + 1);
  const isLastStep = activeStep === steps.length;
  const [alert, setAlert] = useState(false);
  const [summary, setSummary] = useState(false);
  const [successDetails, setSuccessDetails] = useState({});

  const { isPending, mutate: editPickUpOrder } = useMutateEditPickup();

  const { control, handleSubmit } = useForm<EditOrderInputs>({
    resolver: zodResolver(EditOrderSchema),
    defaultValues: {
      waybillNumber: "",
    },
  });

  const shipOrderItems = orderResponse?.shipmentItems;

  const methods = useForm<any>({
    resolver: yupResolver(editshipping),
    mode: "onChange",
    defaultValues: {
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
      paymentType: "",
      deliveryType: "",
      orderNo: "",
      pickupType: "",

      shipmentItems: shipOrderItems,
    },
  });

  const { trigger } = methods;

  const processForm: SubmitHandler<EditOrderInputs> = async (data) => {
    try {
      setLoading(true);
      const response = await getOrderByWayBillNumber({
        waybillNumber: data.waybillNumber,
      });
      console.log({ response });

      setOrderResponse(response[0]);
      if (response?.length > 0) {
        setShowStepper(true);
        // toast.success("Success", {
        //   description: "WayBill Validated Successfully",
        // });
      } else {
        toast.error("Not Found", { description: "WayBill Not Found" });
      }
      setLoading(false);
    } catch (error) {
      console.log({ error });
      setLoading(false);
    }
  };

  const processFormEdit = async (data: any) => {
    const { pickupType, ...remainData } = data;
    console.log(pickupType);

    const formattedData = {
      ...remainData,
      // senderCity: remainData?.senderCity?.value,
      // senderTownID: String(remainData?.senderTownID?.value),
      // recipientCity: remainData?.recipientCity?.value,
      // recipientTownID: String(remainData?.recipientTownID?.value),
      senderCity: remainData?.senderCity,
      senderTownID: String(remainData?.senderTownID),
      recipientCity: remainData?.recipientCity,
      recipientTownID: String(remainData?.recipientTownID),
      pickupType: "1",
      waybillNumber: orderResponse?.waybillNumber,
      orderDate: orderResponse?.orderDate,
      currentStatus: orderResponse?.currentStatus,
    };

    console.log({ formattedData });

    editPickUpOrder(formattedData, {
      onSuccess: (res) => {
        if (res?.data?.transStatus === "Success") {
          toast.success("Successful", {
            description: res?.data?.transStatusDetails,
          });
          setSummary(true);
          setAlert(false);
          setSuccessDetails(res.data);
        } else if (res?.data?.transStatus === "Failed") {
          toast.error("Failed", { description: res?.data?.transStatusDetails });
        }
      },
      onError: (err: any) => {
        console.log({ err });

        toast.error("Failed", { description: err?.response?.data?.Message });
      },
    });
  };

  const RenderStep = useCallback(() => {
    switch (activeStep) {
      case 1:
        return <EditSenderInformation orderResponse={orderResponse} />;
      case 2:
        return <EditRecipientInfo orderResponse={orderResponse} />;
      case 3:
        return (
          <EditPackageInfo
            shipOrderItems={shipOrderItems}
            orderResponse={orderResponse}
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
  }, [activeStep, setActiveStep, orderResponse]);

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

  return (
    <section className="p-4">
      <div className="flex items-center gap-5 py-5">
        <DisplayIcon icon={<MessagesSquare size={18} color="black" />} />
        <div>
          <p className="text-lg font-medium">Edit Order</p>
          <p className="text-sm text-gray-500">Edit all pending order</p>
        </div>
      </div>
      <div>
        <form className="flex items-center gap-6">
          <div className="max-w-md">
            <TextField
              label="Waybill Number"
              name="waybillNumber"
              control={control}
              icon={<Mail size={18} />}
              iconPosition="left"
              placeholder="Enter your waybill number"
            />
          </div>
          <div className="pt-7">
            <Button
              className="text-white hover:bg-flame"
              type="submit"
              label="Edit"
              onClick={handleSubmit(processForm)}
              isLoading={loading}
            />
          </div>
        </form>
      </div>
      <>
        <section className="py-10">
          {showStepper && (
            <div className="w-full">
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
                secongToLastStep={secongToLastStep}
                isLastStep={isLastStep}
                // triggerAlert={triggerAlert}
              />
            </div>
          )}
        </section>

        <ConfirmAlert
          open={alert}
          handleSubmit={methods.handleSubmit(processFormEdit)}
          handleClose={() => setAlert(false)}
          isPending={isPending}
        />
        <SummaryAlert
          open={summary}
          handleClose={() => navigate("/dashboard")}
          reload={() => window.location.reload()}
          successDetails={successDetails}
        />
      </>
    </section>
  );
};

export default OrderEdit;
