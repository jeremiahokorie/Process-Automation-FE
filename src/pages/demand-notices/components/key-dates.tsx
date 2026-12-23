import type { DemandNotice } from "@/api/demand-notices/types";
import { cn } from "@/lib/utils";
import { formatDay, formatMoment } from "./format";

interface Step {
  label: string;
  when: string;
  note?: string | null;
  /** A deadline the payer or office must meet. */
  deadline?: boolean;
  /** Not reached yet. */
  pending?: boolean;
}

/**
 * Every date in the notice's life, in order. Deadlines are always listed,
 * with "Not set yet" until service starts the periods: the dates are never hidden.
 */
export default function KeyDates({
  notice,
  forPayer = false,
}: {
  notice: DemandNotice;
  forPayer?: boolean;
}) {
  const decided =
    notice.decidedAt &&
    (notice.status === "REJECTED" ? "Rejected" : "Approved");
  const steps: Step[] = [
    ...(forPayer
      ? []
      : [
          {
            label: `Created${notice.createdBy ? ` by ${notice.createdBy}` : ""}`,
            when: formatMoment(notice.createdAt),
            pending: !notice.createdAt,
          },
          {
            label: "Submitted for approval",
            when: formatMoment(notice.submittedAt),
            pending: !notice.submittedAt,
          },
          {
            label: decided
              ? `${decided}${notice.decidedBy ? ` by ${notice.decidedBy}` : ""}`
              : "Approved or rejected",
            when: formatMoment(notice.decidedAt),
            note: notice.decisionNote,
            pending: !notice.decidedAt,
          },
        ]),
    {
      label: `Issued${!forPayer && notice.issuedBy ? ` by ${notice.issuedBy}` : ""}`,
      when: formatMoment(notice.issuedAt),
      pending: !notice.issuedAt,
    },
    {
      label: "Served",
      when: formatMoment(notice.service?.servedAt),
      pending: !notice.service,
    },
    {
      label: "Due date",
      when: notice.dueDate
        ? formatDay(notice.dueDate)
        : "Starts when the notice is served",
      deadline: true,
      pending: !notice.dueDate,
    },
    {
      label: "Objection deadline",
      when: notice.objectionDeadline
        ? formatDay(notice.objectionDeadline)
        : "Starts when the notice is served",
      deadline: true,
      pending: !notice.objectionDeadline,
    },
    ...(forPayer
      ? []
      : [
          {
            label: "Enforceable from",
            when: notice.enforceableFrom
              ? formatDay(notice.enforceableFrom)
              : "Not set yet",
            deadline: true,
            pending: !notice.enforceableFrom,
          },
        ]),
    ...(notice.finalNoticeDeadline || !forPayer
      ? [
          {
            label: "Final notice deadline",
            when: notice.finalNoticeDeadline
              ? formatDay(notice.finalNoticeDeadline)
              : "No final notice sent",
            deadline: true,
            pending: !notice.finalNoticeDeadline,
          },
        ]
      : []),
    ...(notice.closedAt
      ? [
          {
            label: "Closed",
            when: formatMoment(notice.closedAt),
            note: notice.closedReason,
          },
        ]
      : []),
  ];

  return (
    <ol className="relative space-y-3 border-l-2 border-slate-200 pl-5">
      {steps.map((step) => (
        <li key={step.label} className="relative">
          <span
            className={cn(
              "absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2",
              step.pending
                ? "border-slate-300 bg-white"
                : step.deadline
                  ? "border-red-600 bg-red-600"
                  : "border-green-600 bg-green-600",
            )}
          />
          <p className="text-xs text-slate-500">{step.label}</p>
          <p
            className={cn(
              "text-sm",
              step.pending ? "text-slate-400" : "font-medium",
              step.deadline && !step.pending && "text-red-700",
            )}
          >
            {step.when}
          </p>
          {step.note && (
            <p className="break-words text-xs text-slate-600">“{step.note}”</p>
          )}
        </li>
      ))}
    </ol>
  );
}
