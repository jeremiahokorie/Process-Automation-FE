export type ServiceType =
  | "COMMERCE_BUSINESS"
  | "COMMERCE_BUSINESS_RENEWAL"
  | "BASEPA_ENV"
  | "BASEPA_ENV_RENEWAL"
  | "SCHOOL_REG"
  | "LESSON_CENTRE_REG"
  | "HEALTH_FACILITY_REG"
  | "RESEARCH_ETHICS"
  | "LANDS_CUSTOMARY"
  | "LANDS_STATUTORY"
  | "TRANSPORT_VEHICLE_LICENCE"
  | "TRANSPORT_VEHICLE_LICENCE_RENEWAL"
  /** A demand notice payment: not an application, and it has no fee. `trackingReference` is the notice number. */
  | "DEMAND_NOTICE";

export type PaymentStatus = "UNPAID" | "PAID";

/** Returned by the submission endpoints. A null amount means no fee is set up yet. */
export interface PaymentInfo {
  trackingReference: string;
  serviceType: ServiceType;
  amount: number | null;
  currency: "NGN";
  paymentStatus: PaymentStatus;
}

export interface ServiceFee {
  serviceType: ServiceType;
  name: string;
  amount: number | null;
  currency: "NGN";
}

export interface Payment {
  reference: string;
  trackingReference: string;
  serviceType: ServiceType;
  serviceName: string;
  amount: number;
  currency: "NGN";
  status: "PENDING" | "SUCCESS" | "FAILED";
  /** Only set while the payment is PENDING. */
  authorizationUrl: string | null;
  channel: string | null;
  message: string | null;
  paidAt: string | null;
  createdAt: string;
}

export interface PaymentPage {
  content: Payment[];
  totalPages: number;
  totalElements: number;
  number: number;
}

/** Where a payment's reference opens: the notice for demand notices, otherwise the application. */
export const paymentTargetPath = ({
  serviceType,
  trackingReference,
}: Pick<Payment, "serviceType" | "trackingReference">) =>
  serviceType === "DEMAND_NOTICE"
    ? `/my-demand-notices/${encodeURIComponent(trackingReference)}`
    : `/tracking/${trackingReference}`;
