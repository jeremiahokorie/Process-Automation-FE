import { ShieldAlert } from "lucide-react";
import type { Inspection } from "@/api/inspection/types";
import { Badge } from "@/components/ui/badge";
import { fullMoment } from "@/lib/approval-pipeline";
import { cn } from "@/lib/utils";

/** Shown next to the status when a global admin decided it by override. */
export function OverriddenBadge({
  inspection,
}: {
  inspection: Pick<Inspection, "overridden">;
}) {
  if (!inspection.overridden) return null;
  return (
    <Badge
      variant="outline"
      className="gap-1 whitespace-nowrap border-amber-300 bg-amber-50 font-semibold text-amber-800"
    >
      <ShieldAlert size={12} /> Overridden
    </Badge>
  );
}

/**
 * "Overridden by … on …: reason" and "In this stage since …", as plain text,
 * for the staff views. Renders nothing when neither applies.
 */
export function OverrideDetails({
  inspection,
  className,
}: {
  inspection: Pick<
    Inspection,
    | "overridden"
    | "overriddenBy"
    | "overriddenAt"
    | "overrideReason"
    | "stageEnteredAt"
  >;
  className?: string;
}) {
  if (!inspection.overridden && !inspection.stageEnteredAt) return null;
  return (
    <div className={cn("space-y-1 text-sm", className)}>
      {inspection.overridden && (
        <p className="whitespace-pre-line rounded-md border border-amber-200 bg-amber-50 p-2 text-amber-900">
          Overridden by {inspection.overriddenBy || "a global admin"}
          {inspection.overriddenAt
            ? ` on ${fullMoment(inspection.overriddenAt)}`
            : ""}
          {inspection.overrideReason ? `: ${inspection.overrideReason}` : ""}
        </p>
      )}
      {inspection.stageEnteredAt && (
        <p className="text-slate-500">
          In this stage since {fullMoment(inspection.stageEnteredAt)}
        </p>
      )}
    </div>
  );
}
