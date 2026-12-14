import { z } from "zod";

export const InspectionSchema = z.object({
  notes: z.string().min(2, { message: "Comment is required" }),
  updatedBy: z.string().min(2, { message: "Name is required" }),
  newStatus: z.enum(["UNDER_REVIEW", "REVIEWED", "VERIFIED", "REJECTED"], {
    errorMap: () => ({ message: "New Status is required" }),
  }),
});

export type InspectionInputs = z.infer<typeof InspectionSchema>;
