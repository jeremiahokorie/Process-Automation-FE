import { z } from "zod";
// import { emailSchema } from "./schema";

export const LoginSchema = z
  .object({
    password: z.string().min(6, { message: "Password must be at least 6 characters" }),
    userName: z.string().min(3, { message: "Username is required" }),
  })
  // .extend({
  //   email: emailSchema,
  // });

export type LoginInputs = z.infer<typeof LoginSchema>;
