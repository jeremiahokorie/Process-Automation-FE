import { PipelineItem, Stage } from "@/lib/approval-pipeline";
import { cn } from "@/lib/utils";

const STAGE_STYLES: Record<Stage["state"], string> = {
  done: "bg-green-600",
  current: "bg-blue-500",
  todo: "bg-slate-200",
  skipped:
    "bg-slate-100 bg-[repeating-linear-gradient(45deg,transparent,transparent_3px,#e2e8f0_3px,#e2e8f0_6px)]",
};

/** The stages a request has passed and the one it is at; red when delayed. */
export default function StageBar({
  item,
  className,
}: {
  item: PipelineItem;
  className?: string;
}) {
  const current = item.stages.find(({ state }) => state === "current");
  return (
    <div className={cn("min-w-[220px]", className)}>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={item.progress}
        aria-label={`${item.progress}% done, at ${current?.label ?? "the end"}`}
        className="flex gap-1"
      >
        {item.stages.map((stage) => (
          <div
            key={stage.label}
            title={`${stage.label}: ${stage.state === "skipped" ? "not needed" : stage.state === "todo" ? "to do" : stage.state}`}
            className={cn(
              "h-2 flex-1 rounded-full",
              STAGE_STYLES[stage.state],
              stage.state === "current" && item.delayed && "bg-red-500",
            )}
          />
        ))}
      </div>
      <div className="mt-1 flex justify-between text-[11px] text-slate-500">
        {item.stages.map((stage) => (
          <span
            key={stage.label}
            className={cn(
              "flex-1 truncate",
              stage.state === "current" && "font-semibold text-slate-800",
              stage.state === "skipped" && "line-through",
            )}
          >
            {stage.label}
          </span>
        ))}
      </div>
    </div>
  );
}
