import { ReactNode } from "react";
import type { Objection } from "@/api/demand-notices/types";
import { OBJECTION_LABELS } from "@/lib/demand-notices";
import { DecisionBadge } from "./notice-badges";
import { formatDay, formatMoment } from "./format";

export default function ObjectionsList({
  objections,
  renderActions,
  emptyText = "No objections.",
}: {
  objections: Objection[];
  renderActions?: (objection: Objection) => ReactNode;
  emptyText?: string;
}) {
  if (!objections.length) {
    return <p className="text-sm text-slate-500">{emptyText}</p>;
  }
  return (
    <ul className="space-y-2 text-sm">
      {objections.map((item) => (
        <li key={item.id} className="space-y-1 rounded-md border p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-slate-500">
              Received {formatDay(item.receivedOn)}
              {item.filedByPayer
                ? ", filed by the payer on the portal"
                : `, written objection${item.recordedBy ? ` recorded by ${item.recordedBy}` : ""}`}
            </p>
            <DecisionBadge
              status={item.status}
              label={OBJECTION_LABELS[item.status]}
            />
          </div>
          <p className="whitespace-pre-line break-words">{item.grounds}</p>
          {item.decidedAt && (
            <div className="rounded bg-slate-50 p-2 text-xs">
              <p className="font-medium">
                {OBJECTION_LABELS[item.status]}
                {item.decidedBy ? ` by ${item.decidedBy}` : ""},{" "}
                {formatMoment(item.decidedAt)}
              </p>
              {item.decisionNote && (
                <p className="whitespace-pre-line break-words">
                  Reasons: {item.decisionNote}
                </p>
              )}
            </div>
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
