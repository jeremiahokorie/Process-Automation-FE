import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

type StepperControlType = {
  activeStep: number;
  // steps?: {
  //     step: number;
  //     title: string;
  // }[];
  prevStep: () => void;
  nextStep: () => void;
  // triggerAlert: () => void;
  beforeLastStep: boolean;
  // secongToLastStep: boolean;
  isLastStep: boolean;
};

export default function StepperControl({
  // steps,
  activeStep,
  prevStep,
  nextStep,
  beforeLastStep,
  // secongToLastStep,
  isLastStep,
  // triggerAlert,
}: StepperControlType) {
  return (
    !isLastStep && (
      <section
        className={cn("flex justify-end w-full p-4 gap-3 bg-secondary/50")}
      >
        <Button
          className={activeStep === 1 ? "hidden" : ""}
          variant="cancel"
          onClick={prevStep}
        >
          Go Back
        </Button>
        {/* {secongToLastStep ? (
          <Button onClick={triggerAlert}>Get Delivery Fee</Button>
        ) : ( */}
        <Button
          onClick={nextStep}
          className="bg-flame text-white hover:bg-flame"
        >
          {beforeLastStep ? "Confirm" : "Next Step"}
        </Button>
      </section>
    )
  );
}
