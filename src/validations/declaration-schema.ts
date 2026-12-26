import { z } from "zod";
import {
  DECLARATION_MESSAGES as M,
  DESCRIPTION_MAX,
  DESCRIPTION_MIN,
} from "@/lib/declaration";

/**
 * Spread into each application form's schema. The description is trimmed, so
 * the submitted value is the trimmed text.
 */
export const declarationFields = {
  description: z
    .string({ required_error: M.descriptionEmpty })
    .trim()
    .min(1, M.descriptionEmpty)
    .min(DESCRIPTION_MIN, M.descriptionShort)
    .max(DESCRIPTION_MAX, M.descriptionLong),
  declarationAccepted: z
    .boolean({
      required_error: M.notAccepted,
      invalid_type_error: M.notAccepted,
    })
    .refine((accepted) => accepted, M.notAccepted),
};

export const DeclarationSchema = z.object(declarationFields);
