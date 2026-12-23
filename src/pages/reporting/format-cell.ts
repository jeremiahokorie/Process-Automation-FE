import { format, parseISO } from "date-fns";
import { ReportCell } from "@/api/reporting/types";
import { nairaFormat } from "@/lib/helpers";

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export const isMoney = (name: string) => name.trim().endsWith("(NGN)");
export const isStatus = (name: string) => /\bstatus$/i.test(name.trim());

export const formatTotal = (name: string, value: number) =>
  isMoney(name) ? nairaFormat.format(value) : value.toLocaleString("en-NG");

export function formatCell(column: string, value: ReportCell): string {
  if (value === null || value === undefined || value === "") return "—";
  if (isMoney(column) && !Number.isNaN(Number(value))) {
    return nairaFormat.format(Number(value));
  }
  if (typeof value === "string") {
    try {
      if (ISO_DATE_TIME.test(value)) {
        return format(parseISO(value), "do MMMM, yyyy h:mm a");
      }
      if (ISO_DATE.test(value)) return format(parseISO(value), "do MMMM, yyyy");
    } catch {
      // Looked like a date but is not one.
    }
  }
  return String(value);
}

/**
 * The notice number in a payments report row for a demand notice, when this
 * cell is its "Application" column, so the cell can link to the notice.
 */
export function demandNoticeRef(
  columns: string[],
  row: ReportCell[],
  index: number,
): string | undefined {
  if (columns[index] !== "Application") return undefined;
  const service = row[columns.indexOf("Service")];
  const value = row[index];
  return service === "Demand Notice" && typeof value === "string" && value
    ? value
    : undefined;
}
