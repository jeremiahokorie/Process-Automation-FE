import { AlertTriangle, Megaphone } from "lucide-react";
import type {
  EnforcementStage,
  NoticeStatus,
  NoticeType,
} from "@/api/demand-notices/types";
import { Badge } from "@/components/ui/badge";
import {
  DECISION_STYLES,
  STAGE_LABELS,
  STATUS_LABELS,
  STATUS_STYLES,
} from "@/lib/demand-notices";
import { cn } from "@/lib/utils";

export function NoticeStatusBadge({ status }: { status: NoticeStatus }) {
  return (
    <Badge
      variant="outline"
      className={cn("whitespace-nowrap font-bold", STATUS_STYLES[status])}
    >
      {STATUS_LABELS[status] ?? status}
    </Badge>
  );
}

export function OverdueTag({ overdue }: { overdue: boolean }) {
  if (!overdue) return null;
  return (
    <Badge
      variant="outline"
      className="gap-1 whitespace-nowrap border-red-300 bg-red-600 font-bold text-white"
    >
      <AlertTriangle size={12} /> Overdue
    </Badge>
  );
}

export function StageTag({ stage }: { stage: EnforcementStage | null }) {
  if (!stage) return null;
  return (
    <Badge
      variant="outline"
      className={cn(
        "gap-1 whitespace-nowrap font-semibold",
        stage === "ENFORCEMENT"
          ? "border-red-300 bg-red-100 text-red-800"
          : "border-orange-300 bg-orange-100 text-orange-800",
      )}
    >
      <Megaphone size={12} /> {STAGE_LABELS[stage]}
    </Badge>
  );
}

export function TypeTag({ type }: { type: NoticeType }) {
  return type === "CONSOLIDATED" ? (
    <Badge
      variant="outline"
      className="whitespace-nowrap border-purple-200 bg-purple-50 text-purple-800"
      title="Consolidated Demand Notice"
    >
      CDN
    </Badge>
  ) : (
    <Badge variant="outline" className="whitespace-nowrap text-gray-600">
      Standard
    </Badge>
  );
}

export function DecisionBadge({
  status,
  label,
}: {
  status: string;
  label: string;
}) {
  return (
    <Badge
      variant="outline"
      className={cn("whitespace-nowrap font-bold", DECISION_STYLES[status])}
    >
      {label}
    </Badge>
  );
}

export function MdaChips({ names }: { names: string[] }) {
  return (
    <div className="flex max-w-64 flex-wrap gap-1">
      {names.map((name) => (
        <span
          key={name}
          className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs text-slate-700"
        >
          {name}
        </span>
      ))}
    </div>
  );
}
