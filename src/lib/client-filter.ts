/**
 * Search and paging in the browser, for lists whose API takes only `page`
 * and `size`: with a filter on, the page loads every record once and filters
 * here.
 */

export type SearchField<T> = (row: T) => unknown;

const normalise = (value: unknown) =>
  String(value ?? "")
    .toLowerCase()
    .replace(/[_\s]+/g, " ")
    .trim();

/**
 * True when every word of the search appears in at least one field, ignoring
 * case and underscores, so "under review" finds UNDER_REVIEW.
 */
export const matchesSearch = <T>(
  row: T,
  search: string,
  fields: SearchField<T>[],
) => {
  const words = normalise(search).split(" ").filter(Boolean);
  if (!words.length) return true;
  const text = fields.map((field) => normalise(field(row))).join(" | ");
  return words.every((word) => text.includes(word));
};

export const paginate = <T>(rows: T[], pageIndex: number, pageSize: number) =>
  rows.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize);

export interface StatusOption {
  value: string;
  label: string;
}

/** The `Status` values of inspections and the applications behind them. */
export const REVIEW_STATUSES: StatusOption[] = [
  { value: "PENDING", label: "Pending" },
  { value: "UNDER_REVIEW", label: "Under review" },
  { value: "REVIEWED", label: "Reviewed" },
  { value: "VERIFIED", label: "Verified" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
  { value: "CANCELLED", label: "Cancelled" },
];

export const ALL = "ALL";
