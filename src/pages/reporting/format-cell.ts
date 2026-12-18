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
