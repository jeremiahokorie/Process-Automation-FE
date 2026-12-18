import { ServiceType } from "@/api/payment/types";

/** ACTIVE until a super admin suspends (reversible) or revokes (final) it. */
export type PermitStatus = "ACTIVE" | "SUSPENDED" | "REVOKED";

export interface PermitFlag {
  reason: string;
  flaggedBy: string;
  flaggedAt: string;
}

/** One issued permit or licence, from `GET /api/permits`. */
export interface PermitRecord {
  trackingReference: string;
  serviceType: ServiceType;
  serviceName: string;
  /** The business, facility, school or applicant the permit is for. */
  holderName: string;
  applicantEmail: string | null;
  issuedAt: string;
  status: PermitStatus;
  /** Why it was last suspended, reinstated or revoked. */
  statusReason: string | null;
  statusChangedBy: string | null;
  statusChangedAt: string | null;
  /** Open flags: those not yet dismissed or acted on. */
  flagCount: number;
  latestFlag: PermitFlag | null;
}

export type PermitHistoryAction =
  | "ISSUED"
  | "FLAGGED"
  | "FLAG_DISMISSED"
  | "SUSPENDED"
  | "REINSTATED"
  | "REVOKED";

export interface PermitHistoryEntry {
  action: PermitHistoryAction;
  reason: string | null;
  by: string;
  at: string;
}

export interface PermitPage {
  content: PermitRecord[];
  totalPages: number;
  totalElements: number;
  number: number;
}

export interface PermitQuery {
  page: number;
  size: number;
  status?: PermitStatus;
  serviceType?: string;
  flagged?: boolean;
  search?: string;
}

/** What a user can do to a permit; each needs a reason. */
export type PermitAction =
  | "FLAG"
  | "DISMISS_FLAGS"
  | "SUSPEND"
  | "REINSTATE"
  | "REVOKE";
