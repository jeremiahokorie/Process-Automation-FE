import { z } from "zod";

export const ReportSchema = z.object({
  mda: z
    .string()
    .min(1, { message: "Select Department/MDA is required" }),
  status: z
    .string()
    .optional(),
  exportFormat: z
    .string()
    .min(1, { message: "Export Format is required" }),
  userId: z
    .string()
    .optional(),
  startDate: z
    .union([z.string(), z.date()])
    .refine((date) => new Date(date).toString() !== "Invalid Date", {
      message: "A valid start date is required",
    })
    .transform((date) => new Date(date)),
  endDate: z
    .union([z.string(), z.date()])
    .refine((date) => new Date(date).toString() !== "Invalid Date", {
      message: "A valid end date is required",
    })
    .transform((date) => new Date(date)),
}).refine((data) => {
  return data.endDate >= data.startDate;
}, {
  message: "End date cannot be prior to start date",
  path: ["endDate"],
});

export type ReportSchemaInputs = z.infer<typeof ReportSchema>;
