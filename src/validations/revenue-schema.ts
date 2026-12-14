import { z } from "zod";

export const RevenueHeadSchema = z.object({
  name: z.string().min(1, { message: "Name is required" }),
  revenueHeadCode: z.string().min(1, { message: "Revenue Head Code is required" }),
  amount: z.coerce.number({ invalid_type_error: "Amount must be a number" }).positive({ message: "Amount must be a positive number" }),
});

export type RevenueHeadInputs = z.infer<typeof RevenueHeadSchema>;
