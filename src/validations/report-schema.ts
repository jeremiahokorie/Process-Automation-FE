import { z } from "zod";

export const ReportSchema = z.object({
  applicationType: z
    .string()
    .min(1, { message: "Application Type is required" }),
  // fileType: z.string().min(1, { message: "File Type is required" }),
  reportType: z.string().min(1, { message: "Report Type is required" }),
  // applicantName: z.string(),
  startDate: z
    .union([z.string(), z.date()])
    .refine((date) => new Date(date).toString() !== "Invalid Date", {
      message: "A valid date joined is required",
    })
    .transform((date) => new Date(date)),
  endDate: z
    .union([z.string(), z.date()])
    .refine((date) => new Date(date).toString() !== "Invalid Date", {
      message: "A valid date joined is required",
    })
    .transform((date) => new Date(date)),
});

export type ReportSchemaInputs = z.infer<typeof ReportSchema>;
