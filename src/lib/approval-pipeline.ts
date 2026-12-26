import {
  differenceInCalendarDays,
  format,
  formatDistanceStrict,
  parseISO,
} from "date-fns";
import type { Inspection } from "@/api/inspection/types";

/** A request waiting longer than this at one stage is flagged as delayed. */
export const DELAY_DAYS = 7;

/**
 * When an application reached its current stage. Older applications have no
 * `stageEnteredAt`, so their submission time is used. Dates are server-local.
 */
export const waitingSince = (
  inspection: Pick<Inspection, "stageEnteredAt" | "createdAt">,
) => inspection.stageEnteredAt || inspection.createdAt;

/** How long it has waited, for example "3 days" or "5 hours". */
export function waitedFor(since: string | null | undefined, now = new Date()) {
  if (!since) return "—";
  const start = parseISO(since);
  if (Number.isNaN(start.getTime())) return "—";
  return start >= now ? "just now" : formatDistanceStrict(start, now);
}

/** A server-local ISO date-time in full, e.g. "26 Dec 2026, 9:15 AM". */
export function fullMoment(value?: string | null) {
  if (!value) return "";
  const date = parseISO(value);
  return Number.isNaN(date.getTime())
    ? value
    : format(date, "d MMM yyyy, h:mm a");
}

const STAGE_LABELS: Record<string, string> = {
  OVERRIDE_APPROVED: "Approved by override",
  OVERRIDE_REJECTED: "Rejected by override",
};

/** A history stage in words, e.g. PAYMENT_CONFIRMED as "PAYMENT CONFIRMED". */
export const stageLabel = (stage: string) =>
  STAGE_LABELS[stage] ?? stage.replace(/_/g, " ");

/** Whole days since, never below zero. */
export const daysSince = (
  since: string | null | undefined,
  now = new Date(),
) => (since ? Math.max(0, differenceInCalendarDays(now, parseISO(since))) : 0);

/** Waiting more than `DELAY_DAYS` days. */
export const isDelayed = (since: string | null | undefined, now = new Date()) =>
  daysSince(since, now) > DELAY_DAYS;

export type StageState = "done" | "current" | "todo" | "skipped";

export interface Stage {
  label: string;
  state: StageState;
}

/** Who must act next. */
export type Party = "Officer" | "Super admin";

export interface PipelineItem {
  inspection: Inspection;
  stages: Stage[];
  /** 0 to 100: the share of stages finished. */
  progress: number;
  waitingOn: Party;
  /** Who is expected to act, as far as the API records it. */
  waitingOnDetail: string;
  /** When the request reached its current stage. */
  since: string;
  daysWaiting: number;
  delayed: boolean;
}

const LABELS = ["Submitted", "Payment", "Officer review", "Final approval"];

const FINISHED = ["APPROVED", "REJECTED", "CANCELLED"];

const isUnpaid = (inspection: Pick<Inspection, "paymentStatus">) =>
  !!inspection.paymentStatus && inspection.paymentStatus !== "PAID";

/**
 * Waiting for authorization or approval: paid (or needing no payment) and not
 * decided yet. A request still awaiting payment is not pending here.
 */
export const isPendingRequest = (
  inspection: Pick<Inspection, "status" | "paymentStatus">,
) => !FINISHED.includes(inspection.status) && !isUnpaid(inspection);

/** Index of the stage the request is at: officer review or final approval. */
const currentIndex = (inspection: Inspection) =>
  inspection.status === "REVIEWED" || inspection.status === "VERIFIED" ? 3 : 2;

/** Where a pending request has got to, who it waits on, and for how long. */
export function toPipelineItem(
  inspection: Inspection,
  now = new Date(),
): PipelineItem {
  const index = currentIndex(inspection);
  const noPayment = inspection.paymentStatus === null;
  const stages: Stage[] = LABELS.map((label, i) => ({
    label,
    state:
      i === 1 && noPayment
        ? "skipped"
        : i < index
          ? "done"
          : i === index
            ? "current"
            : "todo",
  }));
  const counted = stages.filter(({ state }) => state !== "skipped");
  const progress = Math.round(
    (counted.filter(({ state }) => state === "done").length / counted.length) *
      100,
  );

  const waitingOn: Party = index === 2 ? "Officer" : "Super admin";
  const waitingOnDetail =
    index === 3
      ? "Any super admin can give final approval"
      : inspection.status === "UNDER_REVIEW" && inspection.assignedTo
        ? `${inspection.assignedTo} is reviewing it`
        : "Not picked up by an officer yet";

  const since = waitingSince(inspection);
  const daysWaiting = daysSince(since, now);

  return {
    inspection,
    stages,
    progress,
    waitingOn,
    waitingOnDetail,
    since,
    daysWaiting,
    delayed: isDelayed(since, now),
  };
}

/** Permissions that let a staff member review an application. */
const REVIEW_PERMISSIONS = ["INSP_W", "INSP_A"];
const TOP = ["GLOBALADMIN", "SUPERADMIN"];

export interface StaffMember {
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  roles?: string[] | null;
}

export interface WhoCanAct {
  /** Staff whose roles let them review: officers, staff or admins. */
  reviewers: string[];
  /** Super and global admins, who give final approval. */
  approvers: string[];
}

const staffName = (user: StaffMember) =>
  [user.firstName, user.lastName].filter(Boolean).join(" ") ||
  user.email ||
  "Unnamed user";

/**
 * Who can act on a request, from users, roles and permissions: the API does not
 * assign a request to anyone, so these are everyone able to take it.
 */
export function whoCanAct(
  users: StaffMember[],
  roles: { value: string; permissionIds: number[] | null }[],
  permissions: { id: number; value: string }[],
): WhoCanAct {
  const reviewIds = permissions
    .filter(({ value }) => REVIEW_PERMISSIONS.includes(value))
    .map(({ id }) => id);
  const reviewRoles = new Set(
    roles
      .filter(
        ({ value, permissionIds }) =>
          !TOP.includes(value) &&
          (permissionIds ?? []).some((id) => reviewIds.includes(id)),
      )
      .map(({ value }) => value),
  );
  const holds = (user: StaffMember, values: Set<string> | string[]) =>
    (user.roles ?? []).some((role) =>
      values instanceof Set ? values.has(role) : values.includes(role),
    );
  const sorted = (list: StaffMember[]) =>
    list.map(staffName).sort((a, b) => a.localeCompare(b));
  return {
    reviewers: sorted(users.filter((user) => holds(user, reviewRoles))),
    approvers: sorted(users.filter((user) => holds(user, TOP))),
  };
}

export interface PendingOn {
  /** Who it waits on, as a group or a person. */
  title: string;
  /** The people who can act now. */
  names: string[];
}

/** Who a paid, undecided request is pending on. */
export function pendingOn(
  inspection: Pick<Inspection, "status" | "assignedTo">,
  who?: WhoCanAct,
): PendingOn {
  if (inspection.status === "UNDER_REVIEW" && inspection.assignedTo) {
    return {
      title: "Officer reviewing it",
      names: [inspection.assignedTo],
    };
  }
  if (inspection.status === "REVIEWED" || inspection.status === "VERIFIED") {
    return {
      title: "Super admins (final approval)",
      names: who?.approvers ?? [],
    };
  }
  return { title: "Officers who can review", names: who?.reviewers ?? [] };
}
