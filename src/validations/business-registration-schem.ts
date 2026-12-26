import { z } from "zod";
import { declarationFields } from "@/validations/declaration-schema";
// import { emailSchema } from "./schema";

export const BusinessRegisterSchema = z.object({
  businessName: z.string().min(5, { message: "Business Name is required" }),
  ownerName: z.string().min(5, { message: "Owner Name is required" }),
  phone: z.string().min(10, { message: "Phone is required" }),
  businessNumber: z
    .string()
    .trim()
    .min(5, { message: "Business number must be at least 5 characters long" }),
  dateRegistered: z
    .union([z.string(), z.date()])
    .refine((date) => new Date(date).toString() !== "Invalid Date", {
      message: "A valid date joined is required",
    })
    .transform((date) => new Date(date)),
  address: z.string().min(5, { message: "Street address is required" }),
  localGovernmentId: z
    .string({ required_error: "Select the local government area" })
    .min(1, { message: "Select the local government area" }),
  wardId: z
    .string({ required_error: "Select the ward" })
    .min(1, { message: "Select the ward" }),
  /** The category id as a string, as the dropdown holds it. */
  businessTypeId: z
    .string({ required_error: "Select a business category" })
    .min(1, { message: "Select a business category" }),
  email: z
    .string()
    .min(1, { message: "Email address is required" })
    .email({ message: "Please enter a valid email" }),
  ...declarationFields,
});

export type BusinessRegisterInputs = z.infer<typeof BusinessRegisterSchema>;
