import { z } from "zod";
import { emailSchema } from "./schema";

export const RegisterSchema = z
  .object({
    password: z
      .string()
      .min(6, { message: "Password must be at least 6 characters" }),
    username: z
      .string()
      .min(5, { message: "Username must be at least 5 characters" }),
  })
  .extend({
    email: emailSchema,
  });

export type RegisterInputs = z.infer<typeof RegisterSchema>;
