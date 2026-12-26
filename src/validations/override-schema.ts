import { z } from "zod";

export const OVERRIDE_REASON_MIN = 10;
export const OVERRIDE_REASON_MAX = 500;

export const OVERRIDE_MESSAGES = {
  noDecision: "Choose to approve or reject",
  reasonEmpty: "Give the reason for overriding",
  reasonShort: `Give the reason for overriding in at least ${OVERRIDE_REASON_MIN} characters`,
  reasonLong: `The reason must be ${OVERRIDE_REASON_MAX} characters or fewer`,
} as const;

/** The override dialog. The reason is trimmed, so it is sent trimmed. */
export const OverrideSchema = z.object({
  decision: z.enum(["APPROVED", "REJECTED"], {
    // Every failure, missing or "" included, reads the same.
    errorMap: () => ({ message: OVERRIDE_MESSAGES.noDecision }),
  }),
  reason: z
    .string({ required_error: OVERRIDE_MESSAGES.reasonEmpty })
    .trim()
    .min(1, OVERRIDE_MESSAGES.reasonEmpty)
    .min(OVERRIDE_REASON_MIN, OVERRIDE_MESSAGES.reasonShort)
    .max(OVERRIDE_REASON_MAX, OVERRIDE_MESSAGES.reasonLong),
});

export type OverrideInputs = z.infer<typeof OverrideSchema>;

/** What a failed override does to the dialog. */
export type OverrideFailure = "reload" | "leave" | "keep";

/**
 * 409: decided by someone else meanwhile, so close and reload. 403: no longer
 * a global admin, so leave the page. Anything else keeps what was typed.
 */
export function overrideFailure(status?: number): OverrideFailure {
  if (status === 409) return "reload";
  if (status === 403) return "leave";
  return "keep";
}
