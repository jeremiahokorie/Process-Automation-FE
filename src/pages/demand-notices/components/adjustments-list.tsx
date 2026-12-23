import { ReactNode } from "react";
import type { Adjustment } from "@/api/demand-notices/types";
import {
  ADJUSTMENT_LABELS,
  DECISION_LABELS,
  formatNaira,
} from "@/lib/demand-notices";
import { DecisionBadge } from "./notice-badges";
import { formatDay, formatMoment } from "./format";

export default function AdjustmentsList({
  adjustments,
  renderActions,
}: {
  adjustments: Adjustment[];
  renderActions?: (adjustment: Adjustment) => ReactNode;
}) {
  if (!adjustments.length) {
    return (
      <p className="text-sm text-slate-500">
        No waivers, concessions or cancellations.
      </p>
    );
  }
  return (
    <ul className="space-y-2 text-sm">
      {adjustments.map((item) => (
        <li key={item.id} className="space-y-1 rounded-md border p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-medium">
              {ADJUSTMENT_LABELS[item.type]}
              {item.amount != null && <> of {formatNaira(item.amount)}</>}
              {item.lineNo != null ? (
                <span className="text-slate-500">
                  {" "}
                  on liability {item.lineNo}
                </span>
              ) : (
                item.type !== "CANCELLATION" && (
                  <span className="text-slate-500">
                    {" "}
                    across the liabilities
                  </span>
                )
              )}
            </p>
            <DecisionBadge
              status={item.status}
              label={DECISION_LABELS[item.status]}
            />
          </div>
          <p className="break-words">{item.reason}</p>
          {item.legalBasis && (
            <p className="text-xs text-slate-600">
              Legal basis: {item.legalBasis}
            </p>
          )}
          <p className="text-xs text-slate-500">
            Requested{item.requestedBy ? ` by ${item.requestedBy}` : ""},{" "}
            {item.requestedBy
              ? formatMoment(item.requestedAt)
              : formatDay(item.requestedAt)}
          </p>
          {item.decidedAt && (
            <p className="text-xs text-slate-500">
              {DECISION_LABELS[item.status]}
              {item.decidedBy ? ` by ${item.decidedBy}` : ""},{" "}
              {formatMoment(item.decidedAt)}
              {item.decisionNote && <>: “{item.decisionNote}”</>}
            </p>
          )}
          {renderActions && (
            <div className="flex flex-wrap gap-2 pt-1">
              {renderActions(item)}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
