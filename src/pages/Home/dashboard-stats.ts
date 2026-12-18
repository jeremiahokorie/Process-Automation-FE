import { TrackingSummary } from "@/api/tracking/types";

export interface StatusTotals {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
}

/** Statuses still waiting on someone, the applicant or staff. */
const OPEN_STATUSES = ["PENDING", "IN_REVIEW", "ACTION_REQUIRED"];

/** The signed-in user's own applications. Cancelled ones count only in the total. */
export const summariseMyApplications = (
  summary?: TrackingSummary,
): StatusTotals => {
  const counts = summary?.statusCounts ?? {};
  const count = (status: string) => counts[status] ?? 0;
  return {
    total: summary?.total ?? 0,
    pending: OPEN_STATUSES.reduce((sum, status) => sum + count(status), 0),
    approved: count("APPROVED"),
    rejected: count("REJECTED"),
  };
};

type Summary = Record<string, number | undefined> | undefined;

const sum = (data: Summary, fields: string[]) =>
  fields.reduce((total, field) => total + (data?.[field] ?? 0), 0);

/**
 * The same four services as `totalRegisteredApplications`: business, ASEPA,
 * health and schools. Land is shown only in the chart.
 */
export const summariseAllApplications = (data: Summary): StatusTotals => ({
  total: data?.totalRegisteredApplications ?? 0,
  pending: sum(data, [
    "pendingBusinessRegistration",
    "pendingEnvironmental",
    "pendingHealthFacilities",
    "pendingSchools",
  ]),
  approved: sum(data, [
    "totalApprovedBusiness",
    "approvedEnvironmental",
    "approvedHealthFacilities",
    "approvedSchools",
  ]),
  rejected: sum(data, [
    "totalRejectedBusiness",
    "totalRejectedEnvironmental",
    "rejectedHealthFacilities",
    "rejectedSchools",
  ]),
});

export interface PaymentPeriod {
  key: "today" | "month" | "all";
  label: string;
  startDate?: string;
  endDate?: string;
}

/** YYYY-MM-DD in the browser's time zone, as the reports API expects. */
const toDay = (date: Date) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");

export const getPaymentPeriods = (now: Date): PaymentPeriod[] => {
  const today = toDay(now);
  const monthStart = toDay(new Date(now.getFullYear(), now.getMonth(), 1));
  return [
    { key: "today", label: "Paid today", startDate: today, endDate: today },
    {
      key: "month",
      label: "Paid this month",
      startDate: monthStart,
      endDate: today,
    },
    { key: "all", label: "Total revenue to date" },
  ];
};

/** The payments report has one total, "Total received (NGN)". */
export const getReceivedTotal = (totals?: Record<string, number>) => {
  if (!totals) return 0;
  const key =
    Object.keys(totals).find((name) => name.startsWith("Total received")) ??
    Object.keys(totals)[0];
  return Number(key ? totals[key] : 0) || 0;
};
