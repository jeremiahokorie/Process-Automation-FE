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
}

export interface InspectionStatusPayload {
  newStatus: ReviewStatus | "APPROVED";
  updatedBy: string;
  notes: string;
}
