import { PaymentInfo } from "@/api/payment/types";

export type VehicleCategory =
  | "TAXI"
  | "BUS"
  | "MINIBUS"
  | "TRICYCLE"
  | "MOTORCYCLE"
  | "TRUCK"
  | "TANKER"
  | "OTHER";

export type VehicleLicenceStatus =
  | "PENDING"
  | "UNDER_REVIEW"
  | "REVIEWED"
  | "VERIFIED"
  | "APPROVED"
  | "REJECTED"
  | "CANCELLED";

/** One of the licence's document fields, with what was uploaded for it. */
export interface VehicleLicenceDocument {
  id: string;
  label: string;
  fileName: string | null;
  contentType: string | null;
  size: number | null;
  available: boolean;
}

/** The API leaves out fields with no value, so every optional one may be missing. */
export interface VehicleLicence {
  id: number;
  /** Set on first approval and kept on renewal. */
  licenceNumber?: string | null;
  ownerName: string;
  ownerPhone: string;
  ownerEmail?: string;
  ownerAddress: string;
  localGovernmentId?: string;
  localGovernment?: string;
  wardId?: string;
  ward?: string;
  vehicleCategory: VehicleCategory;
  /** Upper case without spaces. */
  plateNumber: string;
  chassisNumber: string;
  engineNumber: string;
  make: string;
  model: string;
  yearOfManufacture: number;
  colour?: string;
  seatingCapacity?: number;
  route?: string;
  motorPark?: string;
  unionName?: string;
  status: VehicleLicenceStatus;
  isPayed?: boolean;
  /** The last decision's comment, such as the reason for rejecting. */
  comment?: string;
  description?: string;
  /** "yyyy-MM-dd". */
  applicationDate?: string;
  approvalDate?: string;
  rejectionDate?: string;
  /** ISO date-times. */
  expiresAt?: string;
  renewedAt?: string;
  createdAt?: string;
  /** Approved but past `expiresAt`: the owner should renew. */
  expired?: boolean;
  /** Only on apply, renew and GET /{id}. */
  documents?: VehicleLicenceDocument[];
  /** Only on apply and renew. */
  payment?: PaymentInfo;
}

export interface VehicleLicencePage {
  content: VehicleLicence[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface VehicleLicenceSummary {
  total: number;
  pending: number;
  reviewed: number;
  approved: number;
  rejected: number;
}

export type VehicleLicenceSortBy =
  | "id"
  | "createdAt"
  | "applicationDate"
  | "status"
  | "plateNumber"
  | "ownerName"
  | "expiresAt";

export interface VehicleLicenceListParams {
  page?: number;
  /** 1 to 100. */
  size?: number;
  sortBy?: VehicleLicenceSortBy;
  sortDir?: "asc" | "desc";
  status?: string;
}

/** The JSON `data` part of an application. */
export interface VehicleLicenceRequest {
  ownerName: string;
  ownerPhone: string;
  ownerEmail?: string;
  ownerAddress: string;
  localGovernmentId: string;
  wardId: string;
  vehicleCategory: VehicleCategory;
  plateNumber: string;
  chassisNumber: string;
  engineNumber: string;
  make: string;
  model: string;
  yearOfManufacture: number;
  colour?: string;
  seatingCapacity?: number;
  route?: string;
  motorPark?: string;
  unionName?: string;
  description: string;
  declarationAccepted: boolean;
}

/** The JSON `data` part of a renewal. A blank operation field keeps the stored value. */
export interface VehicleLicenceRenewalRequest {
  route?: string;
  motorPark?: string;
  unionName?: string;
  description: string;
  declarationAccepted: boolean;
}

export type VehicleLicenceDecision = "review" | "reject" | "approve";
