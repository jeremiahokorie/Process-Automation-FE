import { PermitStatus } from "@/api/permits/types";
import { PaymentStatus } from "@/api/payment/types";

export interface TrackingTimelineEvent {
  stageName: string;
  status: "COMPLETED" | "CURRENT" | "FUTURE";
  completionDate?: string;
  description?: string;
}

export interface TrackingHistoryEntry {
  status: string;
  stage: string;
  changedBy: string | null;
  comment: string | null;
  changedAt: string;
}

export interface ApplicationTracking {
  trackingReference: string;
  serviceName: string;
  mdaName: string;
  submittedAt: string;
  lastUpdatedAt: string;
  currentStage: string;
  status:
    | "PENDING"
    | "IN_REVIEW"
    | "APPROVED"
    | "REJECTED"
    | "CANCELLED"
    | "LICENCE_ISSUED";
  actionRequired: boolean;
  actionType?:
    | "DOCUMENT_UPLOAD"
    | "CLARIFICATION"
    | "PAYMENT"
    | "PHYSICAL_APPEARANCE"
    | null;
  actionMessage?: string;
  timeline: TrackingTimelineEvent[];
  /** Null means this application needs no online payment. */
  paymentStatus: PaymentStatus | null;
  /** True once a super admin has approved, for every application type, and false again while the permit is suspended or revoked. */
  permitAvailable: boolean;
  /** Null until a permit is issued. */
  permitStatus?: PermitStatus | null;
  /** Why the permit was suspended or revoked. */
  permitStatusReason?: string | null;
  /** Only in the details response, not in the list. */
  history?: TrackingHistoryEntry[];
  /** What the applicant said they are applying for; null before descriptions were asked for. */
  description?: string | null;
}

/** `GET /api/tracking/summary`: the signed-in user's own applications. */
export interface TrackingSummary {
  total: number;
  /** Keyed by application status, e.g. PENDING, IN_REVIEW, APPROVED. */
  statusCounts: Record<string, number>;
  actionRequiredCount: number;
}

export interface TrackingFilterOption {
  id: string;
  name: string;
}

export type TrackingMDAFilter = TrackingFilterOption;
export type TrackingServiceFilter = TrackingFilterOption;

export interface TrackingQueryParams {
  page?: number;
  size?: number;
  pageSize?: number;
  search?: string;
  status?: string;
  mdaId?: string;
  serviceId?: string;
  startDate?: string;
  endDate?: string;
}
