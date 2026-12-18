import { z } from "zod";

export const RoleSchema = z.object({
  name: z.string().trim().min(1, { message: "Name is required" }),
  value: z.string().trim().min(1, { message: "Value is required" }),
  description: z.string().trim(),
  /** Permission ids. */
  permissions: z
    .array(z.string())
    .min(1, { message: "Choose at least one permission" }),
});

export type RoleInputs = z.infer<typeof RoleSchema>;
