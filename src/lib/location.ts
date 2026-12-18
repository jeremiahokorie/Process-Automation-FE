import { z } from "zod";

/** The location the API adds to an application. All four are null on older applications. */
export interface RecordedLocation {
  localGovernmentId?: string | null;
  localGovernmentName?: string | null;
  wardId?: string | null;
  wardName?: string | null;
}

/** Shown where no location was recorded. */
export const NO_LOCATION = "—";

/** "Ward, LGA", or as much of it as was recorded. */
export const formatLocation = (
  record: RecordedLocation | null | undefined,
  fallback = NO_LOCATION,
) =>
  [record?.wardName, record?.localGovernmentName].filter(Boolean).join(", ") ||
  fallback;

/** Dropdown options sorted by name. */
export const toSortedOptions = (
  items: { id: string | number; name: string }[] = [],
) =>
  items
    .map(({ id, name }) => ({ value: String(id), label: name }))
    .sort((a, b) => a.label.localeCompare(b.label));

/**
 * The location fields of a form, both required. `of` finishes the messages,
 * as in "Select the ward of the school".
 */
export const requiredLocation = (of: string) => ({
  localGovernmentId: z
    .string({ required_error: `Select the local government area of ${of}` })
    .min(1, { message: `Select the local government area of ${of}` }),
  wardId: z
    .string({ required_error: `Select the ward of ${of}` })
    .min(1, { message: `Select the ward of ${of}` }),
});

/** The location fields when the location may be left out: once an LGA is chosen, so must a ward be. */
export const optionalLocation = {
  localGovernmentId: z.string().optional(),
  wardId: z.string().optional(),
};

export const requireWardWithLga =
  (of: string) =>
  (
    values: { localGovernmentId?: string; wardId?: string },
    ctx: z.RefinementCtx,
  ) => {
    if (values.localGovernmentId && !values.wardId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["wardId"],
        message: `Select the ward of ${of}`,
      });
    }
  };

/** Both ids, or neither when no LGA was chosen. */
export const withOptionalLocation = <
  T extends { localGovernmentId?: string; wardId?: string },
>({
  localGovernmentId,
  wardId,
  ...rest
}: T) =>
  localGovernmentId && wardId ? { ...rest, localGovernmentId, wardId } : rest;

/** The API's 400 messages about the chosen LGA or ward. */
export const isLocationError = (message: string) =>
  /local government area|ward/i.test(message);
