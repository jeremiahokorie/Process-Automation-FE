import { z } from "zod";

export const PermitActionSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(10, "Give the reason in at least 10 characters")
    .max(500, "The reason can be at most 500 characters"),
});

export type PermitActionInputs = z.infer<typeof PermitActionSchema>;
