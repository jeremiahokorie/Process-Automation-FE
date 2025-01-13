import { z } from "zod";
// import { emailSchema } from "./schema";

export const RegisterSchema = z.object({
  password: z
    .string()
    .min(6, { message: "Password must be at least 6 characters" }),
  mobileNo: z.string().min(5, { message: "Mobile No is required" }),
  firstName: z.string().min(5, { message: "First Name is required" }),
  lastName: z.string().min(5, { message: "Last Name is required" }),
  userName: z.string().min(5, { message: "User Name is required" }),
});

export type RegisterInputs = z.infer<typeof RegisterSchema>;
