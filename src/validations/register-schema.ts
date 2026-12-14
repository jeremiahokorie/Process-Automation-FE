import { z } from "zod";
// import { emailSchema } from "./schema";

export const RegisterSchema = z.object({
  password: z
    .string()
    .min(6, { message: "Password must be at least 6 characters" }),
  phoneNumber: z.string().min(10, { message: "Phone Number is required" }),
  firstName: z.string().min(3, { message: "First Name is required" }),
  address: z.string().min(5, { message: "Address is required" }),
  lastName: z.string().min(3, { message: "Last Name is required" }),
  street: z.string().min(3, { message: "Street is required" }),
  city: z.string().min(3, { message: "City is required" }),
  localGovernmentId: z.string().min(1, { message: "Local Government is required" }),
  wardId: z.string().min(1, { message: "Ward is required" }),
  zip: z.string().min(3, { message: "Zip is required" }),
  nin: z.string().min(10, { message: "nin is required" }),
  roleId: z.string().optional(),
  email: z
    .string()
    .min(1, { message: "Email address is required" })
    .email({ message: "Please enter a valid email" }),
});

export type RegisterInputs = z.infer<typeof RegisterSchema>;

export const UserRegisterSchema = z.object({
  password: z.string().optional(),
  phoneNumber: z.string().min(10, { message: "Phone Number is required" }),
  firstName: z.string().min(3, { message: "First Name is required" }),
  address: z.string().min(5, { message: "Address is required" }),
  lastName: z.string().min(3, { message: "Last Name is required" }),
  street: z.string().min(3, { message: "Street is required" }),
  city: z.string().min(3, { message: "City is required" }),
  localGovernmentId: z.string().min(1, { message: "Local Government is required" }),
  wardId: z.string().min(1, { message: "Ward is required" }),
  zip: z.string().min(3, { message: "Zip is required" }),
  nin: z.string().min(10, { message: "nin is required" }),
  roleId: z.string().min(1, { message: "User Role is required" }),
  email: z
    .string()
    .min(1, { message: "Email address is required" })
    .email({ message: "Please enter a valid email" }),
});

export type UserRegisterInputs = z.infer<typeof UserRegisterSchema>;
