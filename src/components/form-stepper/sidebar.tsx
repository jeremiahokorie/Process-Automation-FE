import { Circle, CircleCheck } from "lucide-react";
import { cn } from "@/lib/utils";

type ProgressStepType = {
  step: number;
  title: string;
  activeStep: number;
};

function ProgressStep({ activeStep, step, title }: ProgressStepType) {
  return (
    <div className="flex gap-3 items-center">
      {activeStep === step && <Circle size={20} color="white" fill="#2563eb" />}
      {step < activeStep && (
        <CircleCheck size={20} color="white" fill="green" />
      )}
      {step > activeStep && <Circle size={20} color="white" fill="#d1d5db" />}
      <div
        className={cn("hidden md:flex gap-2", {
          "text-blue-600": step === activeStep,
          "text-green-600": step < activeStep,
        })}
      >
        <p className="font-medium capitalize whitespace-nowrap"> {title} </p>
      </div>
    </div>
  );
}

type SidebarType = {
  activeStep: number;
  steps: {
    step: number;
    title: string;
  }[];
};

export default function Sidebar({ activeStep, steps }: SidebarType) {
  return (
    // <div className="w-[22%] border-r border-r-gray-100">
    <div className="w-[25%] bg-secondary/50 pt-4 grid place-items-center">
      <div className="px-8 flex md:flex-col gap-4">
        {steps.map((d: any) => {
          return (
            d.show && (
              <ProgressStep
                key={d.step}
                activeStep={activeStep}
                title={d.title}
                step={d.step}
              />
            )
          );
        })}
      </div>
    </div>
  );
}
