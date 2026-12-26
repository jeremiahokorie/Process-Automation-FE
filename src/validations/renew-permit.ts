import { z } from "zod";
import { declarationFields } from "@/validations/declaration-schema";

export const RenewPermitSchema = z.object({
  operationalLicenseNumber: z
    .string()
    .min(5, { message: "Operational License Number is required" }),
  permitType: z.string().min(5, { message: "Permit Type is required" }),
  email: z
    .string()
    .min(1, { message: "Email address is required" })
    .email({ message: "Please enter a valid email" }),
  comment: z.string(),
  ...declarationFields,
});

export type RenewPermitInputs = z.infer<typeof RenewPermitSchema>;
