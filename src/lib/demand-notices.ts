import type {
  AdjustmentType,
  DecisionStatus,
  DemandNotice,
  EnforcementStage,
  NoticeAction,
  NoticeLine,
  NoticeStatus,
  NoticeType,
  ObjectionStatus,
  ServiceMethod,
} from "@/api/demand-notices/types";
import { nairaFormat } from "@/lib/helpers";

export const STATUS_LABELS: Record<NoticeStatus, string> = {
  DRAFT: "Draft",
  PENDING_APPROVAL: "Pending approval",
  REJECTED: "Rejected",
  APPROVED: "Approved",
  ISSUED: "Issued",
  SERVED: "Served",
  PART_PAID: "Part paid",
  SETTLED: "Settled",
  CANCELLED: "Cancelled",
  SUPERSEDED: "Superseded",
};

export const STATUS_STYLES: Record<NoticeStatus, string> = {
  DRAFT: "border-gray-200 bg-gray-100 text-gray-700",
  PENDING_APPROVAL: "border-amber-200 bg-amber-100 text-amber-800",
  REJECTED: "border-red-200 bg-red-100 text-red-700",
  APPROVED: "border-blue-200 bg-blue-100 text-blue-700",
  ISSUED: "border-blue-900 bg-blue-900 text-white",
  SERVED: "border-blue-900 bg-blue-900 text-white",
  PART_PAID: "border-teal-200 bg-teal-100 text-teal-800",
  SETTLED: "border-green-200 bg-green-100 text-green-700",
  CANCELLED: "border-gray-600 bg-gray-600 text-white",
  SUPERSEDED: "border-gray-600 bg-gray-600 text-white",
};

/** In lifecycle order, for filters and the dashboard. */
export const NOTICE_STATUSES = (
  Object.keys(STATUS_LABELS) as NoticeStatus[]
).map((value) => ({ value, label: STATUS_LABELS[value] }));

export const TYPE_LABELS: Record<NoticeType, string> = {
  STANDARD: "Standard",
  CONSOLIDATED: "Consolidated Demand Notice (CDN)",
};

export const NOTICE_TYPES = [
  { value: "STANDARD", label: "Standard" },
  { value: "CONSOLIDATED", label: "Consolidated (CDN)" },
];

export const STAGE_LABELS: Record<EnforcementStage, string> = {
  REMINDER: "Reminder sent",
  FINAL_NOTICE: "Final notice sent",
  ENFORCEMENT: "Enforcement authorised",
};

export const ADJUSTMENT_LABELS: Record<AdjustmentType, string> = {
  WAIVER: "Waiver",
  CONCESSION: "Concession",
  CANCELLATION: "Cancellation",
};

export const DECISION_LABELS: Record<DecisionStatus, string> = {
  PENDING: "Pending",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  WITHDRAWN: "Withdrawn",
};

export const OBJECTION_LABELS: Record<ObjectionStatus, string> = {
  PENDING: "Pending",
  UPHELD: "Upheld",
  DISMISSED: "Dismissed",
};

export const DECISION_STYLES: Record<string, string> = {
  PENDING: "border-amber-200 bg-amber-100 text-amber-800",
  APPROVED: "border-green-200 bg-green-100 text-green-700",
  UPHELD: "border-green-200 bg-green-100 text-green-700",
  REJECTED: "border-red-200 bg-red-100 text-red-700",
  DISMISSED: "border-red-200 bg-red-100 text-red-700",
  WITHDRAWN: "border-gray-200 bg-gray-100 text-gray-700",
};

export const SERVICE_METHOD_LABELS: Record<ServiceMethod, string> = {
  PERSONAL: "Personal service",
  SUBSTITUTED: "Substituted (left with an adult at the address)",
  AFFIXED: "Affixed at the premises",
  REGISTERED_POST: "Registered post",
  COURIER: "Courier",
  EMAIL: "Email",
};

export const SERVICE_METHODS = (
  Object.keys(SERVICE_METHOD_LABELS) as ServiceMethod[]
).map((value) => ({ value, label: SERVICE_METHOD_LABELS[value] }));

/** Every method but personal service and email needs a tracking number, waybill, photo or acknowledgement. */
export const proofRequired = (method?: string) =>
  !!method && method !== "PERSONAL" && method !== "EMAIL";

export const ACTION_LABELS: Record<NoticeAction, string> = {
  EDIT: "Edit",
  SUBMIT: "Submit for approval",
  APPROVE: "Approve",
  REJECT: "Reject",
  ISSUE: "Issue",
  RECORD_SERVICE: "Record service",
  REVISE: "Revise",
  REQUEST_WAIVER: "Request waiver",
  REQUEST_CONCESSION: "Request concession",
  REQUEST_CANCELLATION: "Request cancellation",
  RECORD_OBJECTION: "Record objection",
  SEND_REMINDER: "Send reminder",
  SEND_FINAL_NOTICE: "Send final notice",
  AUTHORISE_ENFORCEMENT: "Authorise enforcement",
  PAY: "Pay",
  OBJECT: "Object",
};

const HISTORY_LABELS: Record<string, string> = {
  CREATED: "Created",
  UPDATED: "Updated",
  SUBMITTED: "Submitted for approval",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  ISSUED: "Issued",
  SERVED: "Served",
  PAYMENT_RECEIVED: "Payment received",
  REMINDER_SENT: "Reminder sent",
  FINAL_NOTICE_SENT: "Final notice sent",
  ENFORCEMENT_AUTHORISED: "Enforcement authorised",
  OBJECTION_FILED: "Objection filed",
  OBJECTION_UPHELD: "Objection upheld",
  OBJECTION_DISMISSED: "Objection dismissed",
  ADJUSTMENT_REQUESTED: "Reduction or cancellation requested",
  ADJUSTMENT_APPROVED: "Reduction or cancellation approved",
  ADJUSTMENT_REJECTED: "Reduction or cancellation rejected",
  ADJUSTMENT_WITHDRAWN: "Request withdrawn",
  CANCELLED: "Cancelled",
  REVISION_CREATED: "Revision created",
  SUPERSEDED: "Replaced by a revision",
  SETTLED: "Settled",
};

/** A readable label for any history action, including ones added later. */
export function historyLabel(action: string): string {
  if (HISTORY_LABELS[action]) return HISTORY_LABELS[action];
  const words = action.toLowerCase().replace(/_/g, " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** The number once issued; before that, "Draft #id". */
export const noticeLabel = (notice: {
  id: number;
  noticeNumber: string | null;
}) => notice.noticeNumber ?? `Draft #${notice.id}`;

export const formatNaira = (value: number | null | undefined) =>
  nairaFormat.format(Number(value ?? 0));

/** Rounds to kobo, so sums of decimals do not drift. */
export const roundMoney = (value: number) =>
  Math.round((value + Number.EPSILON) * 100) / 100;

/** Reads an amount typed in a form; blank or invalid counts as 0. */
export const toAmount = (value: unknown) => {
  const number = Number(String(value ?? "").replace(/,/g, ""));
  return Number.isFinite(number) ? number : 0;
};

export const lineTotal = (line: {
  principal?: unknown;
  penalty?: unknown;
  interest?: unknown;
}) =>
  roundMoney(
    toAmount(line.principal) + toAmount(line.penalty) + toAmount(line.interest),
  );

export const grandTotal = (lines: Parameters<typeof lineTotal>[0][]) =>
  roundMoney(lines.reduce((sum, line) => sum + lineTotal(line), 0));

type LimitLine = Pick<
  NoticeLine,
  "lineNo" | "penalty" | "interest" | "waived" | "balance"
>;

/** The most a waiver can relieve on one line: its unpaid penalty and interest. */
const lineWaivable = (line: LimitLine) =>
  Math.max(
    0,
    Math.min(
      roundMoney(line.penalty + line.interest - line.waived),
      line.balance,
    ),
  );

/**
 * The most a waiver or concession may be, for one line or the whole notice. A
 * waiver relieves only penalty and interest; a concession anything owed.
 */
export function adjustmentLimit(
  notice: { balance: number; lines: LimitLine[] },
  type: AdjustmentType,
  lineNo?: number,
): number {
  if (type === "CANCELLATION") return 0;
  const lines = lineNo
    ? notice.lines.filter((line) => line.lineNo === lineNo)
    : notice.lines;
  if (type === "CONCESSION") {
    return lineNo
      ? roundMoney(lines.reduce((sum, line) => sum + line.balance, 0))
      : notice.balance;
  }
  return roundMoney(lines.reduce((sum, line) => sum + lineWaivable(line), 0));
}

/** The notice number in "already billed … on DN-2026-000012", to link to it. */
export function findNoticeNumber(message: string): string | undefined {
  return /\b(?:C?DN)-\d{4}-\d+\b/.exec(message)?.[0];
}

/** Whether the line with this message is about the address, so the field can be focused. */
export const isAddressError = (message: string) =>
  /no address on record/i.test(message);

/** How the API names the signed-in user in `createdBy` and `requestedBy`. */
export function currentUserName(): string {
  const first = localStorage.getItem("firstName") ?? "";
  const last = localStorage.getItem("lastName") ?? "";
  const name = `${first} ${last}`.trim();
  return name || (localStorage.getItem("email") ?? "");
}

/**
 * True when the signed-in user prepared, submitted or requested this, so may
 * not decide on it. Only a hint: the API refuses it with 403 anyway.
 */
export const isOwnWork = (
  me: string,
  ...people: (string | null | undefined)[]
) =>
  !!me &&
  people.some(
    (person) => !!person && person.trim().toLowerCase() === me.toLowerCase(),
  );

/** Statuses after which nothing more happens to the notice. */
export const isClosed = (status: NoticeStatus) =>
  status === "CANCELLED" || status === "SUPERSEDED" || status === "SETTLED";

/** Closed for good: shown stamped on the PDF. */
export const isWithdrawn = (status: NoticeStatus) =>
  status === "CANCELLED" || status === "SUPERSEDED";

/** The amount the payer still owes, never below zero. */
export const outstanding = (notice: Pick<DemandNotice, "balance">) =>
  Math.max(0, notice.balance);

/** Today as YYYY-MM-DD, in the browser's time zone. */
export function todayISO(now = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

const LIVE: NoticeStatus[] = ["ISSUED", "SERVED", "PART_PAID"];

/** Issued and still owed: can be paid, served, objected to, reduced and enforced. */
export const isLive = (status: NoticeStatus) => LIVE.includes(status);

/**
 * Why reminders and the final notice are not offered, in the API's words, or
 * null when nothing here explains it. The API decides; this only explains.
 */
export function enforcementBlocker(
  notice: Pick<
    DemandNotice,
    | "status"
    | "balance"
    | "service"
    | "enforceableFrom"
    | "objections"
    | "adjustments"
    | "actions"
  >,
  today = todayISO(),
): string | null {
  if (!isLive(notice.status) || notice.balance <= 0) {
    return "Only a notice that is still owed can be enforced";
  }
  if (!notice.service) {
    return "Record service of the notice first. Nothing can be enforced before the payer has been served";
  }
  if (notice.enforceableFrom && today < notice.enforceableFrom) {
    return `The payment and objection periods have not ended. Enforcement steps are possible from ${notice.enforceableFrom}`;
  }
  if (
    notice.objections.some(
      ({ status }) => status === "PENDING" || status === "UPHELD",
    )
  ) {
    return "The payer's objection must be decided, and an upheld objection settled by a revision or cancellation, first";
  }
  if (notice.adjustments.some(({ status }) => status === "PENDING")) {
    return "A waiver, concession or cancellation is waiting for a decision";
  }
  if (!notice.actions.includes("REVISE")) {
    return "A revision of this notice is in progress";
  }
  return null;
}

/**
 * The payer's notices to point them to after sign-in: issued, not closed, and
 * still owed, most urgent first (overdue, then the earliest pay-by date, with
 * notices not yet served last). The notice page still shows Pay only when the
 * API lists it in `actions`; this list only decides what to remind them of.
 */
export function payableNotices<
  T extends Pick<
    DemandNotice,
    "noticeNumber" | "status" | "balance" | "overdue" | "dueDate"
  >,
>(notices: T[]): T[] {
  return notices
    .filter((n) => n.noticeNumber && isLive(n.status) && n.balance > 0)
    .sort(
      (a, b) =>
        Number(b.overdue) - Number(a.overdue) ||
        (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999"),
    );
}

/**
 * Identifies one sign-in and the notices shown, so the prompt shows once per
 * sign-in and again when a new notice arrives.
 */
export const noticePromptKey = (token: string, noticeNumbers: string[]) =>
  `${token.slice(-16)}|${[...noticeNumbers].sort().join(",")}`;
