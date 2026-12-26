import { Check, Circle, MapPin, Minus, X } from "lucide-react";
import {
  ApplicationProgress,
  ProgressStep,
  StepState,
} from "@/lib/application-progress";
import { fullMoment } from "@/lib/approval-pipeline";
import { cn } from "@/lib/utils";

const DOT: Record<StepState, string> = {
  done: "bg-green-600 text-white border-green-600",
  current: "bg-blue-600 text-white border-blue-600 ring-4 ring-blue-100",
  failed: "bg-red-600 text-white border-red-600",
  todo: "bg-white text-slate-400 border-slate-300",
  skipped: "bg-slate-100 text-slate-400 border-slate-200",
};

const STATE_TEXT: Record<StepState, string> = {
  done: "Done",
  current: "In progress",
  failed: "Stopped here",
  todo: "Not yet",
  skipped: "Not needed",
};

const HEADLINE: Record<ApplicationProgress["tone"], string> = {
  info: "border-blue-200 bg-blue-50 text-blue-900",
  success: "border-green-200 bg-green-50 text-green-900",
  warning: "border-amber-200 bg-amber-50 text-amber-900",
  danger: "border-red-200 bg-red-50 text-red-900",
};

function StepIcon({ state }: { state: StepState }) {
  const Icon =
    state === "done"
      ? Check
      : state === "failed"
        ? X
        : state === "skipped"
          ? Minus
          : Circle;
  return <Icon size={14} strokeWidth={3} />;
}

/** The application page: every stage, where it is, and when each was reached. */
export function ApplicationProgressSteps({
  progress,
}: {
  progress: ApplicationProgress;
}) {
  return (
    <div className="space-y-5">
      <p
        role="status"
        className={cn(
          "rounded-lg border p-4 text-base font-semibold",
          HEADLINE[progress.tone],
        )}
      >
        {progress.headline}
      </p>
      <ol aria-label="Application progress">
        {progress.steps.map((step: ProgressStep, index) => {
          const last = index === progress.steps.length - 1;
          const here = step.state === "current" || step.state === "failed";
          return (
            <li
              key={step.key}
              aria-current={here ? "step" : undefined}
              className="relative flex gap-4 pb-6 last:pb-0"
            >
              {!last && (
                <span
                  aria-hidden
                  className={cn(
                    "absolute left-[15px] top-8 h-[calc(100%-2rem)] w-0.5",
                    step.state === "done" ? "bg-green-600" : "bg-slate-200",
                  )}
                />
              )}
              <span
                className={cn(
                  "z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2",
                  DOT[step.state],
                )}
              >
                <StepIcon state={step.state} />
              </span>
              <div className="min-w-0 pt-1">
                <p className="flex flex-wrap items-center gap-2 font-semibold text-slate-900">
                  {step.label}
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-xs font-medium",
                      step.state === "done" && "bg-green-50 text-green-700",
                      step.state === "current" && "bg-blue-50 text-blue-700",
                      step.state === "failed" && "bg-red-50 text-red-700",
                      (step.state === "todo" || step.state === "skipped") &&
                        "bg-slate-100 text-slate-500",
                    )}
                  >
                    {STATE_TEXT[step.state]}
                  </span>
                  {here && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700">
                      <MapPin size={12} /> Your application is here
                    </span>
                  )}
                </p>
                <p
                  className={cn(
                    "whitespace-pre-line text-sm",
                    step.state === "failed" ? "text-red-700" : "text-slate-600",
                  )}
                >
                  {step.note}
                </p>
                {step.date && step.state !== "todo" && (
                  <p className="text-xs text-slate-400">
                    {fullMoment(step.date)}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** A list row: one segment per stage, and the stage it is at. */
export function ApplicationProgressBar({
  progress,
}: {
  progress: ApplicationProgress;
}) {
  const at = progress.steps[progress.currentIndex];
  return (
    <div className="min-w-0" title={progress.headline}>
      <div className="flex gap-0.5" aria-hidden>
        {progress.steps.map((step) => (
          <span
            key={step.key}
            className={cn(
              "h-1.5 flex-1 rounded-full",
              step.state === "done" && "bg-green-600",
              step.state === "current" && "bg-blue-500",
              step.state === "failed" && "bg-red-500",
              step.state === "todo" && "bg-slate-200",
              step.state === "skipped" && "bg-slate-100",
            )}
          />
        ))}
      </div>
      <p className="mt-1 text-center text-xs leading-tight text-slate-600">
        {progress.tone === "success" || progress.tone === "danger"
          ? progress.headline
          : at.label}
      </p>
      <span className="sr-only">{progress.headline}</span>
    </div>
  );
}
