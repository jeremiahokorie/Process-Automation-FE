import { z } from "zod";
import { emailSchema } from "./schema";

/** The select value for no local government: a select cannot hold an empty option. */
export const NO_LGA = "NONE";

const optionalText = z.string().trim();

const BaseUserSchema = z.object({
  firstName: z.string().trim().min(1, { message: "First name is required" }),
  lastName: z.string().trim().min(1, { message: "Last name is required" }),
  email: z.string().trim().pipe(emailSchema),
  phoneNumber: optionalText,
  address: optionalText,
  street: optionalText,
  city: optionalText,
  zip: optionalText,
  nin: optionalText,
  localGovernmentId: z.string(),
  wardId: z.string(),
  password: z.string(),
  roleId: z.string(),
});

export type UserInputs = z.infer<typeof BaseUserSchema>;

const requireWard = (data: UserInputs, ctx: z.RefinementCtx) => {
  if (data.localGovernmentId !== NO_LGA && !data.wardId) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["wardId"],
      message: "Choose a ward in this local government",
    });
  }
};

/** Password and role have their own screens, so editing leaves them out. */
export const EditUserSchema = BaseUserSchema.superRefine(requireWard);

/** Ward leaders need a ward, so this has to know which role id is theirs. */
export const createUserSchema = (wardLeaderRoleId?: string) =>
  BaseUserSchema.extend({
    password: z
      .string()
      .min(8, { message: "Password must be at least 8 characters" }),
    roleId: z.string().min(1, { message: "Role is required" }),
  }).superRefine((data, ctx) => {
    requireWard(data, ctx);
    if (
      wardLeaderRoleId &&
      data.roleId === wardLeaderRoleId &&
      data.localGovernmentId === NO_LGA
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["localGovernmentId"],
        message: "A ward leader needs a local government and ward",
      });
    }
  });
