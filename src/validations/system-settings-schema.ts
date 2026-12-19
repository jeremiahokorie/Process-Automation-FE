import { z } from "zod";
import { PaymentKeyMode } from "@/api/settings/types";

export const BrandingSchema = z.object({
  appName: z
    .string()
    .trim()
    .min(2, "Enter the application name")
    .max(60, "Keep the name to 60 characters or fewer"),
  tagline: z
    .string()
    .trim()
    .max(80, "Keep the tagline to 80 characters or fewer"),
});

export type BrandingInputs = z.infer<typeof BrandingSchema>;

/** LIVE for sk_live_/pk_live_ keys, TEST for sk_test_/pk_test_, otherwise null. */
export function keyMode(key: string | null | undefined): PaymentKeyMode | null {
  const match = /^[sp]k_(live|test)_/.exec(key?.trim() ?? "");
  return match ? (match[1].toUpperCase() as PaymentKeyMode) : null;
}

/** One origin per line or comma; blanks and repeats dropped. */
export function parseOrigins(text: string): string[] {
  return [
    ...new Set(
      text
        .split(/[\n,]/)
        .map((line) => line.trim().replace(/\/$/, ""))
        .filter(Boolean),
    ),
  ];
}

const isUrl = (value: string, protocols: string[]) => {
  try {
    return protocols.includes(new URL(value).protocol);
  } catch {
    return false;
  }
};

/** scheme://host[:port], with nothing after it. */
const isOrigin = (value: string) => {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) && url.origin === value;
  } catch {
    return false;
  }
};

interface Current {
  /** Whether a secret key is already saved, so the field may be left blank. */
  secretKeySet: boolean;
  /** The saved key's mode, to compare a new public key against. */
  mode: PaymentKeyMode | null;
}

export function paymentSettingsSchema({ secretKeySet, mode }: Current) {
  return z
    .object({
      secretKey: z.string().trim(),
      publicKey: z.string().trim(),
      baseUrl: z.string().trim(),
      callbackUrl: z.string().trim(),
      allowedOrigins: z.string(),
    })
    .superRefine((data, ctx) => {
      const issue = (path: string, message: string) =>
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: [path], message });

      if (!data.secretKey && !secretKeySet) {
        issue("secretKey", "Enter the Paystack secret key");
      } else if (
        data.secretKey &&
        !/^sk_(live|test)_\w+$/.test(data.secretKey)
      ) {
        issue(
          "secretKey",
          "A Paystack secret key starts with sk_live_ or sk_test_",
        );
      }
      if (data.publicKey && !/^pk_(live|test)_\w+$/.test(data.publicKey)) {
        issue(
          "publicKey",
          "A Paystack public key starts with pk_live_ or pk_test_",
        );
      }
      const secretMode = data.secretKey ? keyMode(data.secretKey) : mode;
      const publicMode = keyMode(data.publicKey);
      if (secretMode && publicMode && secretMode !== publicMode) {
        issue(
          "publicKey",
          `This is a ${publicMode.toLowerCase()} key, but the secret key is a ${secretMode.toLowerCase()} key. Use keys from the same mode.`,
        );
      }
      if (!isUrl(data.baseUrl, ["https:"])) {
        issue("baseUrl", "Enter the API URL, starting with https://");
      }
      if (!isUrl(data.callbackUrl, ["https:", "http:"])) {
        issue(
          "callbackUrl",
          "Enter the full callback page URL, e.g. https://eprocess.space/payment/callback",
        );
      }
      const bad = parseOrigins(data.allowedOrigins).find((o) => !isOrigin(o));
      if (bad) {
        issue(
          "allowedOrigins",
          `"${bad}" is not a site address. Use the form https://example.com, with no path.`,
        );
      }
    });
}

export type PaymentSettingsInputs = z.infer<
  ReturnType<typeof paymentSettingsSchema>
>;
