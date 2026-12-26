import { differenceInCalendarDays, format, parseISO } from "date-fns";
import type { VehicleCategory, VehicleLicence } from "@/api/transport/types";

export const SERVICE_NAME = "Commercial Vehicle Licence";
export const MINISTRY = "Ministry of Transportation";

export const VEHICLE_CATEGORIES: { value: VehicleCategory; label: string }[] = [
  { value: "TAXI", label: "Taxi" },
  { value: "BUS", label: "Bus" },
  { value: "MINIBUS", label: "Minibus" },
  { value: "TRICYCLE", label: "Tricycle (keke)" },
  { value: "MOTORCYCLE", label: "Motorcycle" },
  { value: "TRUCK", label: "Truck" },
  { value: "TANKER", label: "Tanker" },
  { value: "OTHER", label: "Other" },
];

export const categoryLabel = (category?: string | null) =>
  VEHICLE_CATEGORIES.find(({ value }) => value === category)?.label ??
  category ??
  "";

export const MIN_YEAR = 1950;
/** The newest year of manufacture the API accepts. */
export const maxYear = (today = new Date()) => today.getFullYear() + 1;
export const PLATE_MAX = 20;
export const SEATS_MIN = 1;
export const SEATS_MAX = 100;

/** Upper case without spaces, as the API stores it. */
export const normalisePlate = (plate: string) =>
  plate.replace(/\s+/g, "").toUpperCase();

export type DocumentId =
  | "vehicleRegistration"
  | "proofOfOwnership"
  | "insuranceCertificate"
  | "roadworthinessCertificate"
  | "ownerIdentification"
  | "passportPhoto"
  | "unionMembership";

export interface DocumentField {
  id: DocumentId;
  label: string;
  requiredToApply: boolean;
  requiredToRenew: boolean;
}

/** In the API's order. Insurance and roadworthiness run out every year, so a renewal sends new ones. */
export const DOCUMENT_FIELDS: DocumentField[] = [
  {
    id: "vehicleRegistration",
    label: "Vehicle registration papers",
    requiredToApply: true,
    requiredToRenew: false,
  },
  {
    id: "proofOfOwnership",
    label: "Proof of ownership",
    requiredToApply: true,
    requiredToRenew: false,
  },
  {
    id: "insuranceCertificate",
    label: "Insurance certificate",
    requiredToApply: true,
    requiredToRenew: true,
  },
  {
    id: "roadworthinessCertificate",
    label: "Roadworthiness certificate",
    requiredToApply: true,
    requiredToRenew: true,
  },
  {
    id: "ownerIdentification",
    label: "Owner's means of identification",
    requiredToApply: true,
    requiredToRenew: false,
  },
  {
    id: "passportPhoto",
    label: "Owner's passport photograph",
    requiredToApply: true,
    requiredToRenew: false,
  },
  {
    id: "unionMembership",
    label: "Union or association membership",
    requiredToApply: false,
    requiredToRenew: false,
  },
];

export const DOCUMENT_IDS = DOCUMENT_FIELDS.map(({ id }) => id);

export const MAX_FILE_BYTES = 1024 * 1024;
const FILE_TYPES = ["application/pdf", "image/jpeg", "image/png"];
const FILE_EXTENSIONS = /\.(pdf|jpe?g|png)$/i;
export const FILE_ACCEPT =
  ".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png";

/** The API's messages, so the browser and the server say the same thing. */
export const documentMessages = (label: string) => ({
  missing: `Upload the ${label.toLowerCase()}.`,
  type: `${label} must be a PDF, JPG or PNG file.`,
  size: `${label} must be 1 MB or smaller.`,
});

/**
 * What is wrong with a chosen file, or null. Some browsers give no type, so
 * the file name decides then.
 */
export function checkDocument(
  file: { name: string; type: string; size: number },
  label: string,
): string | null {
  const messages = documentMessages(label);
  const typeOk = file.type
    ? FILE_TYPES.includes(file.type)
    : FILE_EXTENSIONS.test(file.name);
  if (!typeOk) return messages.type;
  if (file.size > MAX_FILE_BYTES) return messages.size;
  return null;
}

/** "320 KB" or "1.2 MB". */
export function fileSize(bytes?: number | null): string {
  if (bytes == null) return "";
  if (bytes < 1024) return `${bytes} bytes`;
  if (bytes < MAX_FILE_BYTES) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / MAX_FILE_BYTES).toFixed(1)} MB`;
}

/** "26 Dec 2026", or a dash when there is no date. */
export const formatDay = (value?: string | null) =>
  value ? format(parseISO(value), "d MMM yyyy") : "—";

export const EXPIRES_SOON_DAYS = 30;

export type ExpiryState = "expired" | "soon" | null;

/** An approved licence past its expiry, or within 30 days of it. */
export function expiryState(
  licence: Pick<VehicleLicence, "expired" | "expiresAt" | "status">,
  today = new Date(),
): ExpiryState {
  if (licence.expired) return "expired";
  if (licence.status !== "APPROVED" || !licence.expiresAt) return null;
  const days = differenceInCalendarDays(parseISO(licence.expiresAt), today);
  if (days < 0) return "expired";
  return days <= EXPIRES_SOON_DAYS ? "soon" : null;
}

/** Which fields a 400 from the API is about, so it can be shown under them. */
const FIELD_MESSAGES: [RegExp, string][] = [
  [/^enter the owner's name/i, "ownerName"],
  [/^enter the owner's phone/i, "ownerPhone"],
  [/^enter the owner's address/i, "ownerAddress"],
  [/^choose the vehicle category/i, "vehicleCategory"],
  [/^(enter the plate number|the plate number)/i, "plateNumber"],
  [/^enter the chassis number/i, "chassisNumber"],
  [/^enter the engine number/i, "engineNumber"],
  [/^enter the vehicle make/i, "make"],
  [/^enter the vehicle model/i, "model"],
  [/^enter the year of manufacture/i, "yearOfManufacture"],
  [/^the seating capacity/i, "seatingCapacity"],
];

/**
 * The form fields an API message names: a vehicle or owner field, or each
 * document in "Upload the insurance certificate, owner's passport photograph."
 * or "Proof of ownership must be ...". Empty for any other message.
 */
export function serverErrorFields(message: string): string[] {
  const text = message.trim();
  const field = FIELD_MESSAGES.find(([pattern]) => pattern.test(text));
  if (field) return [field[1]];
  const lower = text.toLowerCase();
  if (lower.startsWith("upload the ")) {
    const listed = lower.slice("upload the ".length).replace(/\.$/, "");
    return DOCUMENT_FIELDS.filter(({ label }) =>
      listed.split(/,\s*/).includes(label.toLowerCase()),
    ).map(({ id }) => id);
  }
  const document = DOCUMENT_FIELDS.find(({ label }) =>
    lower.startsWith(`${label.toLowerCase()} `),
  );
  return document ? [document.id] : [];
}

/** 409 "This vehicle is already licensed (MOT-CVL-...). Renew the licence instead". */
export const isAlreadyLicensed = (message: string) =>
  /already licensed/i.test(message);

const blankToUndefined = (value?: string | null) => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
};

/** Drops blank optional text, so a missing value is sent as missing. */
export function withoutBlanks<T extends Record<string, unknown>>(values: T) {
  return Object.fromEntries(
    Object.entries(values)
      .map(([key, value]) => [
        key,
        typeof value === "string" ? blankToUndefined(value) : value,
      ])
      .filter(([, value]) => value !== undefined && value !== null),
  ) as Partial<T>;
}

/**
 * The multipart body: the form as a JSON `data` part, and one part per chosen
 * document, named by its id.
 */
export function toMultipart(
  data: object,
  files: Partial<Record<DocumentId, File | undefined>>,
): FormData {
  const formData = new FormData();
  formData.append(
    "data",
    new Blob([JSON.stringify(data)], { type: "application/json" }),
  );
  DOCUMENT_IDS.forEach((id) => {
    const file = files[id];
    if (file instanceof File) formData.append(id, file);
  });
  return formData;
}

const DECIDED = ["APPROVED", "REJECTED", "CANCELLED"];

export interface LicenceAbilities {
  /** TRN_W: may apply and renew. */
  canWrite: boolean;
  /** INSP_W or INSP_A. */
  isOfficer: boolean;
  /** TRN_A. */
  canReject: boolean;
  isSuperAdmin: boolean;
  /** The owner's own view; staff looking at someone else's licence get no owner actions. */
  isOwnerView: boolean;
}

/** Which buttons a licence offers. The API checks each again. */
export function licenceActions(
  licence: Pick<
    VehicleLicence,
    "status" | "isPayed" | "licenceNumber" | "expired" | "expiresAt"
  >,
  who: LicenceAbilities,
) {
  const { status } = licence;
  const owner = who.isOwnerView;
  return {
    pay: owner && !licence.isPayed && status === "PENDING",
    // Kept while a renewal waits: the last approved licence still downloads.
    download: status === "APPROVED" || !!licence.licenceNumber,
    renew: owner && who.canWrite && status === "APPROVED",
    /** Expired or expiring within 30 days. */
    renewUrgent: status === "APPROVED" && expiryState(licence) !== null,
    applyAgain: owner && who.canWrite && status === "REJECTED",
    review: who.isOfficer && status === "PENDING" && !!licence.isPayed,
    reject: who.canReject && !DECIDED.includes(status),
    approve:
      who.isSuperAdmin && (status === "REVIEWED" || status === "VERIFIED"),
  };
}
