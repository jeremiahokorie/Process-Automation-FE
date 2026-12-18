import { z } from "zod";

export const ChangePasswordSchema = z
  .object({
    // No length check: older passwords may be shorter.
    currentPassword: z
      .string()
      .min(1, { message: "Enter the password you use now" }),
    newPassword: z
      .string()
      .min(8, { message: "Password must be at least 8 characters" }),
    confirmPassword: z
      .string()
      .min(1, { message: "Enter the new password again" }),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    path: ["newPassword"],
    message: "Choose a password different from your current one",
  });

export type ChangePasswordInputs = z.infer<typeof ChangePasswordSchema>;
