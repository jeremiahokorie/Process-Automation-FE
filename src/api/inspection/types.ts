import { PaymentStatus } from "@/api/payment/types";

/** What an officer may set. Approval is separate and only for super admins. */
export type ReviewStatus =
  | "UNDER_REVIEW"
  | "REVIEWED"
  | "VERIFIED"
  | "REJECTED";

export interface Inspection {
  id: number;
  sourceService: string;
  applicantName: string;
  applicationType: string;
  status: ReviewStatus | "PENDING" | "APPROVED" | "CANCELLED";
  /** Null means this application needs no online payment. */
  paymentStatus: PaymentStatus | null;
  trackingReference: string | null;
  assignedTo: string | null;
  notes: string | null;
  /** The applicant's description from the current submission; null on older applications. */
  description?: string | null;
  createdAt: string;
  updatedAt: string;
  /** When it reached its current stage; null on older applications. */
  stageEnteredAt?: string | null;
  /** True when a global admin decided it by override. */
  overridden?: boolean;
  overriddenAt?: string | null;
  /** The global admin's name. */
  overriddenBy?: string | null;
  overrideReason?: string | null;
}

/** Who a pending application waits on, for `GET /inspection/pending-approval`. */
export type WaitingOn = "OFFICER" | "SUPERADMIN";

/** `GET /inspection/pending-approval/summary`. */
export interface PendingApprovalSummary {
  total: number;
  /** Status PENDING or UNDER_REVIEW. */
  waitingOnOfficer: number;
  /** Status REVIEWED or VERIFIED. */
  waitingOnSuperAdmin: number;
}

export interface InspectionPage {
  content: Inspection[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

/** `POST /inspection/{id}/override`. */
export interface OverridePayload {
  decision: "APPROVED" | "REJECTED";
  reason: string;
}

export interface InspectionStatusPayload {
  newStatus: ReviewStatus | "APPROVED";
  updatedBy: string;
  notes: string;
}

/** One submitted field, as text. */
export interface ReviewField {
  label: string;
  value: string | null;
}

export interface ReviewSection {
  title: string;
  fields: ReviewField[];
}

export interface ReviewDocument {
  /** Key for `GET /inspection/{id}/documents/{id}`. */
  id: string;
  label: string;
  fileName: string | null;
  contentType: string | null;
  size: number | null;
  /** False when nothing was uploaded or the file is missing. */
  available: boolean;
}

export interface ReviewHistoryEntry {
  status: string;
  stage: string;
  changedBy: string | null;
  comment: string | null;
  changedAt: string;
}

/** `GET /inspection/{id}/review`: everything an officer reviews before deciding. */
export interface ApplicationReview {
  inspection: Inspection;
  serviceLabel: string | null;
  applicant: {
    name: string | null;
    email: string | null;
    phone: string | null;
  } | null;
  sections: ReviewSection[];
  documents: ReviewDocument[];
  history: ReviewHistoryEntry[];
}
