/** `GET /api/settings/branding`, public. A null field means "use the portal's default". */
export interface BrandingSettings {
  appName: string | null;
  tagline: string | null;
  /** API path of the uploaded logo, with a `?v=` that changes on every upload. */
  logoUrl: string | null;
  faviconUrl: string | null;
  updatedAt?: string | null;
}

export interface BrandingPayload {
  appName: string;
  tagline: string;
}

export type BrandingImageKind = "logo" | "favicon";

export type PaymentKeyMode = "LIVE" | "TEST";

/** `GET /api/settings/payment`, super admins only. The secret key itself is never sent back. */
export interface PaymentSettings {
  provider: "PAYSTACK";
  baseUrl: string;
  callbackUrl: string | null;
  allowedCallbackOrigins: string[];
  publicKey: string | null;
  secretKeySet: boolean;
  /** Prefix and last four characters, e.g. "sk_live_••••1a2b". */
  secretKeyHint: string | null;
  mode: PaymentKeyMode | null;
  /** PORTAL once a super admin has saved settings here, DEFAULT while the server's configuration is used. */
  source: "PORTAL" | "DEFAULT";
  updatedAt: string | null;
  updatedBy: string | null;
}

/** A blank or missing `secretKey` keeps the one already saved. */
export interface PaymentSettingsPayload {
  baseUrl: string;
  callbackUrl: string;
  allowedCallbackOrigins: string[];
  publicKey: string | null;
  secretKey?: string;
}

export interface PaymentTestResult {
  ok: boolean;
  message: string;
  mode?: PaymentKeyMode | null;
}

/** An authority whose title is printed on permits and licences, and who signs them. */
export type SignatoryKey =
  | "COMMERCE"
  | "ENVIRONMENT"
  | "EDUCATION"
  | "HEALTH"
  | "LANDS"
  | "TRANSPORTATION";

/** `GET /api/settings/signatories`, global admins only. */
export interface Signatory {
  key: SignatoryKey;
  /** "Ministry of Health". */
  ministry: string;
  /** Printed under the signature: "Honourable Commissioner for Health". */
  title: string;
  /** Printed above the title when set: "Dr. Ngozi Okafor". */
  name: string | null;
  /** API path of the signature image, with a `?v=` that changes on every upload; null when none. */
  signatureUrl: string | null;
  /** The permits and licences this authority signs, e.g. "Health Facility Licence". */
  documents: string[];
  updatedAt: string | null;
  updatedBy: string | null;
}

export interface SignatoryPayload {
  title: string;
  /** Blank removes the name. */
  name: string;
}
