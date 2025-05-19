import { z } from "zod";

export const LoginSchema = z.object({
  password: z
    .string()
    .min(6, { message: "Password must be at least 6 characters" }),
  email: z
    .string()
    .min(1, { message: "Email address is required" })
    .email({ message: "Please enter a valid email" }),
});

export const LoginWithBIRSSchema = z.object({
  birsNumber: z.string().min(5, { message: "BIRS number is required" }),
});

export type LoginInputs = z.infer<typeof LoginSchema>;
export type LoginWithBirsInputs = z.infer<typeof LoginWithBIRSSchema>;
