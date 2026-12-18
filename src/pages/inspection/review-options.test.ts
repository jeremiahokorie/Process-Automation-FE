import { expect, it } from "vitest";
import { getReviewOptions } from "./review-options";

const canReject = (service: string, ...held: string[]) =>
  getReviewOptions(service, (permission) => held.includes(permission)).some(
    ({ value }) => value === "REJECTED",
  );

it("needs the service's own permission to reject", () => {
  expect(canReject("BUSINESS REGISTRATION", "ENV_A")).toBe(false);
  expect(canReject("RENEW BUSINESS REGISTRATION", "BUS_REG_A")).toBe(true);
  expect(canReject("APPLICATION PERMIT", "BUS_REG_A")).toBe(false);
  expect(canReject("RENEW APPLICATION PERMIT", "ENV_A")).toBe(true);
  expect(canReject("HEALTH")).toBe(true);
});
