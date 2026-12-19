import { BrandingImageKind, BrandingSettings } from "@/api/settings/types";
import { unwrap } from "@/api/settings/unwrap";

export interface Branding {
  appName: string;
  tagline: string;
  logoUrl: string;
  faviconUrl: string;
}

/** What the portal shows until a super admin changes it, or when the settings can't be loaded. */
export const DEFAULT_BRANDING: Branding = {
  appName: "Abia State",
  tagline: "Process Automation Portal",
  logoUrl: "/abia_logo.png",
  faviconUrl: "/abia_logo.png",
};

/**
 * Turns an API path such as `/api/settings/branding/logo?v=3` into a URL the
 * browser can load, by putting the API base URL in front. Full URLs are kept.
 */
export function apiAssetUrl(
  path: string | null | undefined,
  baseUrl = "",
): string | null {
  const value = path?.trim();
  if (!value) return null;
  if (/^(https?:|data:|blob:)/i.test(value)) return value;
  return `${baseUrl.replace(/\/$/, "")}${value.startsWith("/") ? "" : "/"}${value}`;
}

/** The API's branding with the defaults filled in. */
export function resolveBranding(
  data: Partial<BrandingSettings> | null | undefined,
  baseUrl = "",
): Branding {
  const logoUrl = apiAssetUrl(data?.logoUrl, baseUrl);
  return {
    appName: data?.appName?.trim() || DEFAULT_BRANDING.appName,
    tagline: data?.tagline?.trim() || DEFAULT_BRANDING.tagline,
    logoUrl: logoUrl ?? DEFAULT_BRANDING.logoUrl,
    // A new logo also serves as the tab icon until a favicon of its own is uploaded.
    faviconUrl:
      apiAssetUrl(data?.faviconUrl, baseUrl) ??
      logoUrl ??
      DEFAULT_BRANDING.faviconUrl,
  };
}

/** "Abia State" becomes ["Abia", "State"], for the sidebar's two-weight name. */
export function splitAppName(name: string): [string, string] {
  const trimmed = name.trim();
  const space = trimmed.indexOf(" ");
  return space < 0
    ? [trimmed, ""]
    : [trimmed.slice(0, space), trimmed.slice(space + 1)];
}

/** A CSS `url()` that survives quotes and spaces in the URL. */
export const cssUrl = (url: string) => `url(${JSON.stringify(url)})`;

export const BRANDING_IMAGE_RULES: Record<
  BrandingImageKind,
  { types: string[]; maxBytes: number; accept: string; hint: string }
> = {
  logo: {
    types: ["image/png", "image/jpeg", "image/webp"],
    maxBytes: 1024 * 1024,
    accept: ".png,.jpg,.jpeg,.webp",
    hint: "PNG, JPG or WebP, up to 1 MB. A square image with a transparent background works best.",
  },
  favicon: {
    types: ["image/png", "image/x-icon", "image/vnd.microsoft.icon"],
    maxBytes: 256 * 1024,
    accept: ".png,.ico",
    hint: "PNG or ICO, up to 256 KB. Square, at least 32 × 32 pixels.",
  },
};

/** Why this file can't be used, or null when it can. */
export function checkBrandingImage(
  file: Pick<File, "type" | "size" | "name">,
  kind: BrandingImageKind,
): string | null {
  const rules = BRANDING_IMAGE_RULES[kind];
  const type =
    file.type ||
    (file.name.toLowerCase().endsWith(".ico") ? "image/x-icon" : "");
  if (!rules.types.includes(type)) {
    return kind === "logo"
      ? "Choose a PNG, JPG or WebP image."
      : "Choose a PNG or ICO image.";
  }
  if (file.size > rules.maxBytes) {
    return kind === "logo"
      ? "The logo must be 1 MB or smaller."
      : "The favicon must be 256 KB or smaller.";
  }
  return null;
}

const CACHE_KEY = "branding";

/** The last branding loaded, so the next visit doesn't flash the defaults first. */
export function readCachedBranding(): BrandingSettings | undefined {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    // Older visits may have stored the whole `{ status, data }` response.
    return raw ? unwrap<BrandingSettings>(JSON.parse(raw)) : undefined;
  } catch {
    return undefined;
  }
}

export function writeCachedBranding(data: BrandingSettings) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch {
    // Storage full or blocked: the defaults show until the API answers.
  }
}
