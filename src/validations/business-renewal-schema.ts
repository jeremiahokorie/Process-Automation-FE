import { z } from "zod";
import { declarationFields } from "@/validations/declaration-schema";
// import { emailSchema } from "./schema";

export const BusinessRenewalSchema = z.object({
  businessNumber: z.string().min(5, { message: "Business Number is required" }),
  email: z
    .string()
    .min(1, { message: "Email address is required" })
    .email({ message: "Please enter a valid email" }),
  ...declarationFields,
});

export type BusinessRenewalInputs = z.infer<typeof BusinessRenewalSchema>;
