import { z } from "zod";
// import { emailSchema } from "./schema";

export const BusinessRegisterSchema = z.object({
  businessName: z.string().min(5, { message: "Business Name is required" }),
  ownerName: z.string().min(5, { message: "Owner Name is required" }),
  phone: z.string().min(10, { message: "Phone is required" }),
  businessNumber: z.string().min(5, { message: "Business Number is required" }),
  dateRegistered: z
    .union([z.string(), z.date()])
    .refine((date) => new Date(date).toString() !== "Invalid Date", {
      message: "A valid date joined is required",
    })
    .transform((date) => new Date(date)),
  address: z.string().min(5, { message: "Address is required" }),
  email: z
    .string()
    .min(1, { message: "Email address is required" })
    .email({ message: "Please enter a valid email" }),
});

export type BusinessRegisterInputs = z.infer<typeof BusinessRegisterSchema>;
