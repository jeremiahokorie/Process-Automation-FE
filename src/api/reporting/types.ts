export type ReportSource =
  | "APPLICATIONS"
  | "PAYMENTS"
  | "COMMERCE"
  | "BASEPA"
  | "WARD_ACTIVITY";

export type ReportFormat = "PDF" | "EXCEL" | "CSV";

/** Query params shared by the preview and the download. Empty ones are left out. */
export interface ReportFilters {
  source: ReportSource;
  /** YYYY-MM-DD, inclusive. */
  startDate?: string;
  /** YYYY-MM-DD, inclusive. */
  endDate?: string;
  status?: string;
  serviceType?: string;
  paymentStatus?: string;
  userId?: string;
}

export type ReportCell = string | number | null;

export interface ReportPreview {
  title: string;
  columns: string[];
  /** Values in the same order as `columns`. */
  rows: ReportCell[][];
  /** Covers the whole report, not only this page. */
  totals: Record<string, number>;
  /** Starts at 0. */
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}
