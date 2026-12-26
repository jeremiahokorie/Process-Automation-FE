import { z } from "zod";
import { declarationFields } from "@/validations/declaration-schema";

export const AbiaIdApplicationSchema = z.object({
  address: z
    .string()
    .min(1, { message: "Address is required" })
    .max(200, { message: "Address is too long" }),
  lgaId: z.string().min(1, { message: "LGA is required" }),
  wardId: z.string().min(1, { message: "Ward is required" }),
  dateOfBirth: z
    .union([z.string(), z.date()])
    .refine((date) => new Date(date).toString() !== "Invalid Date", {
      message: "Date of birth is required",
    }),
  nin: z
    .string()
    .regex(/^\d{11}$/, { message: "NIN must be exactly 11 digits" }),
  ...declarationFields,
});

export type AbiaIdApplicationInputs = z.infer<typeof AbiaIdApplicationSchema>;
