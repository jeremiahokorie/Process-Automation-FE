import { z } from "zod";

// The date picker gives a Date, and "" or null once cleared.
const optionalDate = z
  .union([z.date(), z.literal(""), z.null()])
  .transform((date) => date || null);

export const ReportSchema = z
  .object({
    source: z.string().min(1, { message: "Select a report" }),
    status: z.string(),
    serviceType: z.string(),
    paymentStatus: z.string(),
    user: z.object({ value: z.string(), label: z.string() }).nullable(),
    startDate: optionalDate,
    endDate: optionalDate,
  })
  .refine(
    ({ startDate, endDate }) => !startDate || !endDate || endDate >= startDate,
    {
      message: "End date cannot be before the start date",
      path: ["endDate"],
    },
  );

export type ReportSchemaInputs = z.infer<typeof ReportSchema>;
