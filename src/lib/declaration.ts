import type { UseFormSetError } from "react-hook-form";
import { getErrorMessage } from "@/lib/api-error";

/**
 * The description and declaration every application form sends. The API
 * applies the same rules and answers 400 with these messages.
 */
export const DESCRIPTION_MIN = 20;
export const DESCRIPTION_MAX = 2000;

export const DECLARATION_MESSAGES = {
  descriptionEmpty: "Describe what you are applying for",
  descriptionShort: `Describe what you are applying for in at least ${DESCRIPTION_MIN} characters`,
  descriptionLong: `The description must be ${DESCRIPTION_MAX} characters or fewer`,
  notAccepted: "Confirm the declaration and indemnity before you submit",
} as const;

export interface DeclarationValues {
  description: string;
  declarationAccepted: boolean;
}

export const DECLARATION_DEFAULTS: DeclarationValues = {
  description: "",
  declarationAccepted: false,
};

/** The declaration's paragraphs: the text is split on blank lines. */
export const declarationParagraphs = (text: string) =>
  text
    .split(/\r?\n\s*\r?\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

/**
 * Which field an API message is about, so it can be shown under that field;
 * null for any other message.
 */
export function declarationErrorField(
  message: string,
): keyof DeclarationValues | null {
  const text = message.trim().toLowerCase();
  if (text.startsWith("confirm the declaration")) return "declarationAccepted";
  if (
    text.startsWith("describe what you are applying for") ||
    text.startsWith("the description must be")
  ) {
    return "description";
  }
  return null;
}

/** For multipart forms: the two values as form fields. */
export function appendDeclaration(
  formData: FormData,
  { description, declarationAccepted }: DeclarationValues,
) {
  formData.append("description", description.trim());
  formData.append("declarationAccepted", String(declarationAccepted));
}

/**
 * Shows a 400 about the description or declaration under its field. Returns
 * false for any other error. The form keeps everything entered.
 */
export function showDeclarationError(
  error: unknown,
  setError: UseFormSetError<DeclarationValues>,
): boolean {
  const message = getErrorMessage(error, "");
  const field = declarationErrorField(message);
  if (!field) return false;
  setError(field, { type: "server", message }, { shouldFocus: true });
  return true;
}
