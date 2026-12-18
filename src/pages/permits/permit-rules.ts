import {
  PermitAction,
  PermitHistoryAction,
  PermitRecord,
  PermitStatus,
} from "@/api/permits/types";
import { StatusOption } from "@/lib/client-filter";

export const PERMIT_STATUSES: StatusOption[] = [
  { value: "ACTIVE", label: "Active" },
  { value: "SUSPENDED", label: "Suspended" },
  { value: "REVOKED", label: "Revoked" },
];

export const FLAG_FILTERS: StatusOption[] = [
  { value: "true", label: "Flagged" },
  { value: "false", label: "Not flagged" },
];

export const STATUS_LABELS: Record<PermitStatus, string> = {
  ACTIVE: "Active",
  SUSPENDED: "Suspended",
  REVOKED: "Revoked",
};

export const HISTORY_LABELS: Record<PermitHistoryAction, string> = {
  ISSUED: "Issued",
  FLAGGED: "Flagged",
  FLAG_DISMISSED: "Flags dismissed",
  SUSPENDED: "Suspended",
  REINSTATED: "Reinstated",
  REVOKED: "Revoked",
};

interface ActionCopy {
  label: string;
  title: string;
  description: string;
  confirm: string;
  done: string;
  /** Asks for a second click, because it cannot be undone. */
  isFinal?: boolean;
}

export const ACTION_COPY: Record<PermitAction, ActionCopy> = {
  FLAG: {
    label: "Flag",
    title: "Flag for review",
    description:
      "Report suspected corruption or illegal activity. A super admin decides whether to suspend or revoke the permit.",
    confirm: "Flag permit",
    done: "Flagged for a super admin to review",
  },
  DISMISS_FLAGS: {
    label: "Dismiss flags",
    title: "Dismiss flags",
    description:
      "Close every open flag on this permit. It stays active and is kept in its history.",
    confirm: "Dismiss flags",
    done: "Flags dismissed",
  },
  SUSPEND: {
    label: "Suspend",
    title: "Suspend permit",
    description:
      "The permit stops being valid until it is reinstated. The holder can no longer download it and is told why.",
    confirm: "Suspend",
    done: "Permit suspended",
  },
  REINSTATE: {
    label: "Reinstate",
    title: "Reinstate permit",
    description:
      "The permit becomes valid again and the holder can download it.",
    confirm: "Reinstate",
    done: "Permit reinstated",
  },
  REVOKE: {
    label: "Revoke",
    title: "Revoke permit",
    description:
      "The permit is cancelled for good. This cannot be undone: the holder would have to apply again.",
    confirm: "Revoke permanently",
    done: "Permit revoked",
    isFinal: true,
  },
};

/**
 * What this user may do to a permit. Officers and admins only flag;
 * suspending, reinstating, revoking and dismissing flags are for super admins.
 * A revoked permit is final.
 */
export function getPermitActions(
  permit: Pick<PermitRecord, "status" | "flagCount">,
  { isSuperAdmin, canFlag }: { isSuperAdmin: boolean; canFlag: boolean },
): PermitAction[] {
  if (permit.status === "REVOKED") return [];
  const actions: PermitAction[] = [];
  if (canFlag || isSuperAdmin) actions.push("FLAG");
  if (!isSuperAdmin) return actions;
  if (permit.flagCount > 0) actions.push("DISMISS_FLAGS");
  actions.push(permit.status === "ACTIVE" ? "SUSPEND" : "REINSTATE");
  actions.push("REVOKE");
  return actions;
}
