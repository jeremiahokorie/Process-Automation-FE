import { Location } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { getPostLoginPath } from "./post-login-path";

const from = (pathname: string, search = "") =>
  ({ state: { from: { pathname, search, hash: "" } } }) as unknown as Location;

describe("getPostLoginPath", () => {
  it("returns a payer to the demand notice they opened from an email", () => {
    expect(getPostLoginPath(from("/my-demand-notices/CDN-2026-000001"))).toBe(
      "/my-demand-notices/CDN-2026-000001",
    );
  });

  it("keeps payments and reports, and sends everyone else to the dashboard", () => {
    expect(
      getPostLoginPath(from("/payment/callback", "?reference=PAY-1")),
    ).toBe("/payment/callback?reference=PAY-1");
    expect(getPostLoginPath(from("/reports", "?source=PAYMENTS"))).toBe(
      "/reports?source=PAYMENTS",
    );
    expect(getPostLoginPath(from("/demand-notices/4"))).toBe("/dashboard");
  });
});
