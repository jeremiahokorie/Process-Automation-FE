/** Signature images: PNG (best with a transparent background) or JPG. */
export const SIGNATURE_RULES = {
  types: ["image/png", "image/jpeg"],
  maxBytes: 512 * 1024,
  accept: ".png,.jpg,.jpeg,image/png,image/jpeg",
  hint: "Use a PNG with a transparent or white background, wider than tall, about 600 × 160 pixels.",
};

export const SIGNATURE_MESSAGES = {
  type: "Choose a PNG or JPG image of the signature.",
  size: "The signature must be 512 KB or smaller.",
  titleEmpty: "Enter the title printed under the signature",
  titleLong: "The title must be 120 characters or fewer",
  nameLong: "The name must be 120 characters or fewer",
};

export const SIGNATORY_TEXT_MAX = 120;

/** Why this file can't be used as a signature, or null when it can. */
export function checkSignatureImage(
  file: Pick<File, "type" | "size" | "name">,
): string | null {
  const type =
    file.type ||
    (/\.png$/i.test(file.name)
      ? "image/png"
      : /\.jpe?g$/i.test(file.name)
        ? "image/jpeg"
        : "");
  if (!SIGNATURE_RULES.types.includes(type)) return SIGNATURE_MESSAGES.type;
  if (file.size > SIGNATURE_RULES.maxBytes) return SIGNATURE_MESSAGES.size;
  return null;
}

export const SIGNATORY_LABELS: Record<string, string> = {
  COMMERCE: "Ministry of Commerce",
  ENVIRONMENT: "Ministry of Environment",
  EDUCATION: "Ministry of Education",
  HEALTH: "Ministry of Health",
  LANDS: "Ministry of Lands",
  TRANSPORTATION: "Ministry of Transportation",
};

/** Which text field a 400 is about, so it shows under that field; null for any other message. */
export function signatoryErrorField(message: string): "title" | "name" | null {
  const text = message.trim().toLowerCase();
  if (text.startsWith("enter the title") || text.startsWith("the title")) {
    return "title";
  }
  if (text.startsWith("the name")) return "name";
  return null;
}

interface SignatoryLike {
  key: string;
  signatureUrl: string | null;
  updatedAt: string | null;
  updatedBy: string | null;
}

/**
 * The list with one card's signature replaced from an upload or removal
 * response. Only the signature part changes, so a title or name being typed
 * in that card is not lost.
 */
export function withSignature<T extends SignatoryLike>(
  list: T[] | undefined,
  updated: SignatoryLike,
): T[] | undefined {
  return list?.map((item) =>
    item.key === updated.key
      ? {
          ...item,
          signatureUrl: updated.signatureUrl,
          updatedAt: updated.updatedAt,
          updatedBy: updated.updatedBy,
        }
      : item,
  );
}

/** The list with one card replaced from a save response. */
export function withSignatory<T extends { key: string }>(
  list: T[] | undefined,
  updated: T,
): T[] | undefined {
  return list?.map((item) => (item.key === updated.key ? updated : item));
}
