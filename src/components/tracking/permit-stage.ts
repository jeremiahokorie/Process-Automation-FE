import {
  ApplicationTracking,
  TrackingHistoryEntry,
} from "@/api/tracking/types";

/** What to show instead of the permit buttons while there is no permit. */
export function getPermitStage({
  status,
  paymentStatus,
  currentStage,
  permitStatus,
}: Pick<ApplicationTracking, "status" | "paymentStatus" | "currentStage"> &
  Partial<Pick<ApplicationTracking, "permitStatus">>) {
  if (permitStatus === "SUSPENDED") return "Permit suspended";
  if (permitStatus === "REVOKED") return "Permit revoked";
  if (status === "REJECTED") return "Rejected";
  if (status === "CANCELLED") return "Cancelled";
  if (paymentStatus === "UNPAID") return "Pay to continue";
  if (status === "PENDING" || status === "IN_REVIEW") return "Under review";
  return currentStage;
}

/** The newest comment, whichever way round the API orders the history. */
export function getLastComment(history: TrackingHistoryEntry[] = []) {
  return history
    .filter(({ comment }) => comment?.trim())
    .reduce<
      TrackingHistoryEntry | undefined
    >((last, entry) => (!last || entry.changedAt >= last.changedAt ? entry : last), undefined)
    ?.comment;
}
