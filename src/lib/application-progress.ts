import type {
  ApplicationTracking,
  TrackingHistoryEntry,
} from "@/api/tracking/types";

export type StepState = "done" | "current" | "todo" | "failed" | "skipped";

export interface ProgressStep {
  key: "SUBMITTED" | "PAYMENT" | "DOCUMENTS" | "INSPECTION" | "PERMIT";
  label: string;
  state: StepState;
  /** When the step was reached, from the history; null when unknown. */
  date: string | null;
  /** One line about the step, for the applicant. */
  note: string;
}

export interface ApplicationProgress {
  steps: ProgressStep[];
  /** The step the application is at, or the last one when finished. */
  currentIndex: number;
  /** What it means for the applicant now, e.g. "Your permit has been issued". */
  headline: string;
  tone: "info" | "success" | "warning" | "danger";
}

type Source = Pick<
  ApplicationTracking,
  | "status"
  | "currentStage"
  | "paymentStatus"
  | "permitAvailable"
  | "permitStatus"
  | "permitStatusReason"
  | "submittedAt"
> & { history?: TrackingHistoryEntry[] };

/** How far each tracking stage name has got, on the steps' scale. */
const REACHED: Record<string, number> = {
  APPLICATION_SUBMITTED: 0,
  PAYMENT_CONFIRMED: 1,
  UNDER_REVIEW: 1,
  REVIEWED: 2,
  VERIFIED: 3,
  APPROVED: 4,
  OVERRIDE_APPROVED: 4,
};

const IN_PROGRESS: Record<ProgressStep["key"], string> = {
  SUBMITTED: "Your application was submitted",
  PAYMENT: "Waiting for your payment",
  DOCUMENTS: "Your documents are being reviewed",
  INSPECTION: "Your documents were reviewed: inspection is next",
  PERMIT: "Inspection completed: waiting for final approval",
};

const firstDate = (history: TrackingHistoryEntry[], stages: string[]) =>
  history.find(({ stage }) => stages.includes(stage))?.changedAt ?? null;

const lastComment = (history: TrackingHistoryEntry[], stages: string[]) =>
  [...history].reverse().find(({ stage }) => stages.includes(stage))?.comment ??
  null;

/**
 * The applicant's view of where an application is: submitted, paid, documents
 * reviewed, inspection completed, permit issued. Worked out from what the
 * tracking endpoints send (status, current stage, payment and history).
 */
export function applicationProgress(app: Source): ApplicationProgress {
  const history = app.history ?? [];
  const stages = [app.currentStage, ...history.map(({ stage }) => stage)];
  const reached = Math.max(0, ...stages.map((stage) => REACHED[stage] ?? 0));
  const noPayment = app.paymentStatus === null;
  const unpaid = !!app.paymentStatus && app.paymentStatus !== "PAID";
  const approved = app.status === "APPROVED" || reached === 4;
  const rejected = app.status === "REJECTED";
  const cancelled = app.status === "CANCELLED";
  const withdrawn =
    app.permitStatus === "SUSPENDED" || app.permitStatus === "REVOKED";

  // The step the application is at now.
  let current: number;
  if (approved) current = 4;
  else if (unpaid) current = 1;
  else current = Math.min(4, Math.max(2, reached + 1));

  const stopped = rejected || cancelled;
  // The list has no history, so it cannot tell where a rejection happened.
  const unknownStop = stopped && history.length === 0;
  const steps: ProgressStep[] = [
    {
      key: "SUBMITTED",
      label: "Submitted",
      state: "done",
      date: firstDate(history, ["APPLICATION_SUBMITTED"]) ?? app.submittedAt,
      note: "We received your application.",
    },
    {
      key: "PAYMENT",
      label: "Payment",
      state: noPayment ? "skipped" : "todo",
      date: firstDate(history, ["PAYMENT_CONFIRMED"]),
      note: noPayment
        ? "No payment is needed."
        : unpaid
          ? "Pay the application fee so it can be reviewed."
          : "Your payment was confirmed.",
    },
    {
      key: "DOCUMENTS",
      label: "Documents reviewed",
      state: "todo",
      date: firstDate(history, ["REVIEWED"]),
      note:
        reached >= 2 || approved
          ? "An officer reviewed your documents."
          : app.currentStage === "UNDER_REVIEW"
            ? "An officer is reviewing your documents."
            : "Waiting for an officer to review your documents.",
    },
    {
      key: "INSPECTION",
      label: "Inspection completed",
      state: "todo",
      date: firstDate(history, ["VERIFIED"]),
      note:
        reached >= 3 || approved
          ? "The inspection is complete."
          : "An officer will inspect and verify your application.",
    },
    {
      key: "PERMIT",
      label: "Permit issued",
      state: "todo",
      date: firstDate(history, ["APPROVED", "OVERRIDE_APPROVED"]),
      note: withdrawn
        ? `Your permit is ${app.permitStatus === "REVOKED" ? "revoked" : "suspended"}${app.permitStatusReason ? `: ${app.permitStatusReason}` : "."}`
        : approved
          ? "Your permit has been issued."
          : "Your permit is issued once your application is approved.",
    },
  ];

  steps.forEach((step, index) => {
    if (step.state === "skipped") return;
    if (index < current || (approved && index === 4 && !withdrawn)) {
      step.state = "done";
    } else if (index === current) {
      step.state = unknownStop
        ? "todo"
        : stopped || (approved && withdrawn)
          ? "failed"
          : "current";
    }
  });

  if (stopped && !unknownStop) {
    const failed = steps[current];
    const reason = lastComment(history, [
      "REJECTED",
      "OVERRIDE_REJECTED",
      "CANCELLED",
    ]);
    failed.note = `${rejected ? "Your application was rejected" : "Your application was cancelled"} at this stage${reason ? `: ${reason}` : "."}`;
    failed.date = firstDate(history, [
      "REJECTED",
      "OVERRIDE_REJECTED",
      "CANCELLED",
    ]);
  }

  let headline: string;
  let tone: ApplicationProgress["tone"] = "info";
  if (approved && withdrawn) {
    headline = steps[4].note;
    tone = "danger";
  } else if (approved) {
    headline = "Your permit has been issued";
    tone = "success";
  } else if (rejected) {
    headline = "Your application was rejected";
    tone = "danger";
  } else if (cancelled) {
    headline = "Your application was cancelled";
    tone = "danger";
  } else if (unpaid) {
    headline = "Waiting for your payment";
    tone = "warning";
  } else {
    headline = IN_PROGRESS[steps[current].key];
  }

  return { steps, currentIndex: current, headline, tone };
}
