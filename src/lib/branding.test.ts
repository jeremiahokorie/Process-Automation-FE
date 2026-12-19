import { describe, expect, it } from "vitest";
import {
  DEFAULT_BRANDING,
  apiAssetUrl,
  checkBrandingImage,
  cssUrl,
  resolveBranding,
  splitAppName,
} from "./branding";

describe("resolveBranding", () => {
  it("uses the defaults when nothing is set or the settings didn't load", () => {
    expect(resolveBranding(undefined)).toEqual(DEFAULT_BRANDING);
    expect(
      resolveBranding({
        appName: "  ",
        tagline: null,
        logoUrl: null,
        faviconUrl: "",
      }),
    ).toEqual(DEFAULT_BRANDING);
  });

  it("puts the API base URL in front of uploaded images", () => {
    const branding = resolveBranding(
      {
        appName: " Abia eServices ",
        tagline: "One portal",
        logoUrl: "/api/settings/branding/logo?v=3",
        faviconUrl: "/api/settings/branding/favicon?v=1",
      },
      "/api",
    );
    expect(branding).toEqual({
      appName: "Abia eServices",
      tagline: "One portal",
      logoUrl: "/api/api/settings/branding/logo?v=3",
      faviconUrl: "/api/api/settings/branding/favicon?v=1",
    });
  });

  it("uses an uploaded logo as the tab icon until a favicon is uploaded", () => {
    expect(
      resolveBranding({ logoUrl: "/api/settings/branding/logo?v=2" }, "/api")
        .faviconUrl,
    ).toBe("/api/api/settings/branding/logo?v=2");
  });
});

describe("apiAssetUrl", () => {
  it("keeps full URLs and handles slashes", () => {
    expect(apiAssetUrl("https://cdn.example.com/logo.png", "/api")).toBe(
      "https://cdn.example.com/logo.png",
    );
    expect(apiAssetUrl("x/logo", "https://api.example.com/")).toBe(
      "https://api.example.com/x/logo",
    );
    expect(apiAssetUrl(null, "/api")).toBeNull();
  });
});

describe("splitAppName", () => {
  it("splits at the first space", () => {
    expect(splitAppName("Abia State")).toEqual(["Abia", "State"]);
    expect(splitAppName("Abia State Portal")).toEqual(["Abia", "State Portal"]);
    expect(splitAppName("Portal")).toEqual(["Portal", ""]);
  });
});

describe("checkBrandingImage", () => {
  const file = (name: string, type: string, size = 1000) => ({
    name,
    type,
    size,
  });

  it("accepts the allowed types and sizes", () => {
    expect(
      checkBrandingImage(file("logo.png", "image/png"), "logo"),
    ).toBeNull();
    expect(
      checkBrandingImage(file("logo.webp", "image/webp"), "logo"),
    ).toBeNull();
    expect(checkBrandingImage(file("favicon.ico", ""), "favicon")).toBeNull();
  });

  it("refuses SVG, other files and large images", () => {
    expect(checkBrandingImage(file("logo.svg", "image/svg+xml"), "logo")).toBe(
      "Choose a PNG, JPG or WebP image.",
    );
    expect(checkBrandingImage(file("logo.jpg", "image/jpeg"), "favicon")).toBe(
      "Choose a PNG or ICO image.",
    );
    expect(
      checkBrandingImage(file("big.png", "image/png", 1024 * 1024 + 1), "logo"),
    ).toBe("The logo must be 1 MB or smaller.");
    expect(
      checkBrandingImage(file("big.png", "image/png", 300 * 1024), "favicon"),
    ).toBe("The favicon must be 256 KB or smaller.");
  });
});

it("quotes CSS urls", () => {
  expect(cssUrl("/a b'.png")).toBe(`url("/a b'.png")`);
});
