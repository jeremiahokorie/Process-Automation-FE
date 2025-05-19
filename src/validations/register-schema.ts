import { z } from "zod";
// import { emailSchema } from "./schema";

export const RegisterSchema = z.object({
  password: z
    .string()
    .min(6, { message: "Password must be at least 6 characters" }),
  phoneNumber: z.string().min(5, { message: "Phone Number is required" }),
  firstName: z.string().min(5, { message: "First Name is required" }),
  address: z.string().min(5, { message: "Address is required" }),
  lastName: z.string().min(5, { message: "Last Name is required" }),
  username: z.string().min(5, { message: "User Name is required" }),
  email: z
    .string()
    .min(1, { message: "Email address is required" })
    .email({ message: "Please enter a valid email" }),
});

export type RegisterInputs = z.infer<typeof RegisterSchema>;
