import { format, parseISO } from "date-fns";

/** "3 May 2026". Date-only values are read as local dates. */
export const formatDay = (value?: string | null) =>
  value ? format(parseISO(value), "d MMM yyyy") : "—";

/** "3 May 2026, 10:15 AM". */
export const formatMoment = (value?: string | null) =>
  value ? format(parseISO(value), "d MMM yyyy, h:mm a") : "—";
