import { expect, it } from "vitest";
import { getPermitActions } from "./permit-rules";

const officer = { isSuperAdmin: false, canFlag: true };
const superAdmin = { isSuperAdmin: true, canFlag: true };

it("lets officers and admins only flag", () => {
  expect(getPermitActions({ status: "ACTIVE", flagCount: 2 }, officer)).toEqual(
    ["FLAG"],
  );
  expect(
    getPermitActions(
      { status: "ACTIVE", flagCount: 0 },
      { isSuperAdmin: false, canFlag: false },
    ),
  ).toEqual([]);
});

it("gives super admins suspend or reinstate, revoke, and dismiss when flagged", () => {
  expect(
    getPermitActions({ status: "ACTIVE", flagCount: 0 }, superAdmin),
  ).toEqual(["FLAG", "SUSPEND", "REVOKE"]);
  expect(
    getPermitActions({ status: "SUSPENDED", flagCount: 1 }, superAdmin),
  ).toEqual(["FLAG", "DISMISS_FLAGS", "REINSTATE", "REVOKE"]);
});

it("treats revoked as final", () => {
  expect(
    getPermitActions({ status: "REVOKED", flagCount: 1 }, superAdmin),
  ).toEqual([]);
});
