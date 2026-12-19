import { describe, expect, it } from "vitest";
import {
  BrandingSchema,
  keyMode,
  parseOrigins,
  paymentSettingsSchema,
} from "./system-settings-schema";

const valid = {
  secretKey: "",
  publicKey: "",
  baseUrl: "https://api.paystack.co",
  callbackUrl: "https://eprocess.space/payment/callback",
  allowedOrigins: "https://eprocess.space\nhttp://localhost:5173",
};

const errors = (
  values: Partial<typeof valid>,
  current = { secretKeySet: true, mode: "LIVE" as const },
) => {
  const result = paymentSettingsSchema(current).safeParse({
    ...valid,
    ...values,
  });
  return result.success
    ? {}
    : Object.fromEntries(
        result.error.issues.map((i) => [i.path[0], i.message]),
      );
};

describe("payment settings", () => {
  it("keeps the saved secret key when the field is left blank", () => {
    expect(errors({})).toEqual({});
  });

  it("needs a secret key when none is saved yet", () => {
    expect(errors({}, { secretKeySet: false, mode: null as never })).toEqual({
      secretKey: "Enter the Paystack secret key",
    });
  });

  it("checks the key formats", () => {
    expect(errors({ secretKey: "pk_live_abc" }).secretKey).toBe(
      "A Paystack secret key starts with sk_live_ or sk_test_",
    );
    expect(errors({ publicKey: "sk_live_abc" }).publicKey).toBe(
      "A Paystack public key starts with pk_live_ or pk_test_",
    );
    expect(
      errors({ secretKey: "sk_test_abc123", publicKey: "pk_test_x1" }),
    ).toEqual({});
  });

  it("refuses keys from different modes", () => {
    expect(
      errors({ secretKey: "sk_live_a1", publicKey: "pk_test_b2" }).publicKey,
    ).toMatch(/test key, but the secret key is a live key/);
    // Compared with the saved key's mode when the secret key is left blank
    expect(errors({ publicKey: "pk_test_b2" }).publicKey).toMatch(/live key/);
  });

  it("checks the URLs and origins", () => {
    expect(errors({ baseUrl: "http://api.paystack.co" }).baseUrl).toBe(
      "Enter the API URL, starting with https://",
    );
    expect(
      errors({ callbackUrl: "eprocess.space/payment" }).callbackUrl,
    ).toMatch(/full callback page URL/);
    expect(
      errors({ allowedOrigins: "https://ok.example\nhttps://bad.example/path" })
        .allowedOrigins,
    ).toBe(
      '"https://bad.example/path" is not a site address. Use the form https://example.com, with no path.',
    );
  });
});

it("reads the mode from a key", () => {
  expect(keyMode("sk_live_123")).toBe("LIVE");
  expect(keyMode(" pk_test_123")).toBe("TEST");
  expect(keyMode("abc")).toBeNull();
  expect(keyMode(undefined)).toBeNull();
});

it("parses origins one per line or comma, dropping trailing slashes and repeats", () => {
  expect(
    parseOrigins(
      " https://a.example/ \n\nhttps://b.example, https://a.example",
    ),
  ).toEqual(["https://a.example", "https://b.example"]);
});

it("needs an application name", () => {
  expect(BrandingSchema.safeParse({ appName: " ", tagline: "" }).success).toBe(
    false,
  );
  expect(
    BrandingSchema.safeParse({ appName: "Abia State", tagline: "" }).success,
  ).toBe(true);
});
