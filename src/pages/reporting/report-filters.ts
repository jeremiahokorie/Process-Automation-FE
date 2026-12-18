import { isValid, parseISO } from "date-fns";
import { ReportFilters, ReportSource } from "@/api/reporting/types";

/** The form value for "no filter": a select cannot hold an empty option. */
export const ALL = "ALL";

const REVIEW_STATUSES = [
  "PENDING",
  "UNDER_REVIEW",
  "REVIEWED",
  "VERIFIED",
  "APPROVED",
  "REJECTED",
  "CANCELLED",
];

interface SourceConfig {
  title: string;
  statuses: string[];
  adminOnly?: boolean;
  hasServiceType?: boolean;
  hasPaymentStatus?: boolean;
}

export const REPORT_SOURCES: Record<ReportSource, SourceConfig> = {
  APPLICATIONS: {
    title: "Applications",
    statuses: [
      "PENDING",
      "IN_REVIEW",
      "APPROVED",
      "REJECTED",
      "CANCELLED",
      "ACTION_REQUIRED",
    ],
    hasServiceType: true,
    hasPaymentStatus: true,
  },
  PAYMENTS: {
    title: "Payments",
    statuses: ["PENDING", "SUCCESS", "FAILED"],
    hasServiceType: true,
  },
  COMMERCE: {
    title: "Business registrations",
    statuses: REVIEW_STATUSES,
    adminOnly: true,
  },
  BASEPA: {
    title: "Environmental permits",
    statuses: REVIEW_STATUSES,
    adminOnly: true,
  },
  WARD_ACTIVITY: {
    title: "Ward activities",
    statuses: ["COMPLETED", "ONGOING", "NEEDS_ATTENTION"],
    adminOnly: true,
  },
};

export const PAYMENT_STATUSES = ["UNPAID", "PAID"];

export const getSourceOptions = (isAdmin: boolean) =>
  Object.entries(REPORT_SOURCES)
    .filter(([, { adminOnly }]) => isAdmin || !adminOnly)
    .map(([value, { title }]) => ({ value, label: title }));

const isDate = (value?: string | null) =>
  !!value && /^\d{4}-\d{2}-\d{2}$/.test(value) && isValid(parseISO(value));

/**
 * Keeps only the filters that are set and apply to the source, from the form or
 * the URL. Null when the source is missing or not on this user's menu.
 */
export function toReportFilters(
  raw: Partial<Record<keyof ReportFilters, string | null>>,
  isAdmin: boolean,
): ReportFilters | null {
  const source = getSourceOptions(isAdmin).find(
    ({ value }) => value === raw.source,
  )?.value as ReportSource | undefined;
  if (!source) return null;
  const config = REPORT_SOURCES[source];

  const filters: ReportFilters = { source };
  if (isDate(raw.startDate)) filters.startDate = raw.startDate!;
  if (isDate(raw.endDate)) filters.endDate = raw.endDate!;
  if (raw.status && config.statuses.includes(raw.status)) {
    filters.status = raw.status;
  }
  if (config.hasServiceType && raw.serviceType && raw.serviceType !== ALL) {
    filters.serviceType = raw.serviceType;
  }
  if (
    config.hasPaymentStatus &&
    raw.paymentStatus &&
    PAYMENT_STATUSES.includes(raw.paymentStatus)
  ) {
    filters.paymentStatus = raw.paymentStatus;
  }
  if (isAdmin && raw.userId) filters.userId = raw.userId;
  return filters;
}
