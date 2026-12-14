import { PaymentStatus } from "@/api/payment/types";

export interface TrackingTimelineEvent {
  stageName: string;
  status: 'COMPLETED' | 'CURRENT' | 'FUTURE';
  completionDate?: string;
  description?: string;
}

export interface ApplicationTracking {
  trackingReference: string;
  serviceName: string;
  mdaName: string;
  submittedAt: string;
  lastUpdatedAt: string;
  currentStage: string;
  status: 'PENDING' | 'IN_REVIEW' | 'APPROVED' | 'REJECTED' | 'CANCELLED' | 'LICENCE_ISSUED';
  actionRequired: boolean;
  actionType?: 'DOCUMENT_UPLOAD' | 'CLARIFICATION' | 'PAYMENT' | 'PHYSICAL_APPEARANCE' | null;
  actionMessage?: string;
  timeline: TrackingTimelineEvent[];
  /** Null means this application needs no online payment. */
  paymentStatus: PaymentStatus | null;
  permitAvailable: boolean;
}

export interface TrackingSummary {
  total: number;
  actionRequired: number;
  pending: number;
  inReview: number;
  approved: number;
  rejected: number;
}

export interface TrackingFilterOption {
  id: string;
  name: string;
}

export type TrackingMDAFilter = TrackingFilterOption;
export type TrackingServiceFilter = TrackingFilterOption;

export interface TrackingQueryParams {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: string;
  mdaId?: string;
  serviceId?: string;
  startDate?: string;
  endDate?: string;
}