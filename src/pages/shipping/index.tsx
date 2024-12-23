import React, { useCallback, useEffect, useState } from "react";
import { FormProvider, SubmitHandler, useForm } from "react-hook-form";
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

type FieldName = keyof Inputs;

const initialValues = {
  description: "",
  weight: "",
  promoCode: "",
  declaredValue: "",
  insure: "",
  recipientName: "",
  recipientPhoneNumber: "",
  recipientEmail: "",
  deliveryAddress: "",
  name: "",
  phoneNumber: "",
  email: "",
  pickup: "",
};

const Shipping = () => {
  const [activeStep, setActiveStep] = useState(1);
  const beforeLastStep = activeStep === steps.length - 1;
  const isLastStep = activeStep === steps.length;
  const [alert, setAlert] = useState(false);

  const methods = useForm<Inputs>({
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
        return <PackageInfo />;
      case 6:
        return <SuccessPage setActiveStep={setActiveStep} />;
      default:
        return null;
    }
  }, [activeStep, setActiveStep]);

  const processForm: SubmitHandler<Inputs> = async (data) => {
    console.log({ data });
  };

  const nextStep = async () => {
    const { fields } = steps[activeStep - 1];
    const output = await trigger(fields as FieldName[], { shouldFocus: true });
    if (!output) return;

    if (activeStep < steps.length - 1) {
      setActiveStep((prevStep: any) => prevStep + 1);
      return;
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

  return (
    <>
      <div>
        <div className="w-full">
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
            // steps={steps}
            activeStep={activeStep}
            prevStep={prevStep}
            nextStep={nextStep}
            beforeLastStep={beforeLastStep}
            isLastStep={isLastStep}
          />
        </div>
      </div>
      <ConfirmAlert
        open={alert}
        handleSubmit={methods.handleSubmit(processForm)}
        handleClose={() => setAlert(false)}
        // isPending={isPending}
      />
    </>
  );
};

export default Shipping;
