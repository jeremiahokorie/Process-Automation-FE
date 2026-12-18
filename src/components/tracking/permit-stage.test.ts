import { expect, it } from "vitest";
import { getLastComment, getPermitStage } from "./permit-stage";

it.each([
  ["PENDING", "UNPAID", "Pay to continue"],
  ["PENDING", "PAID", "Under review"],
  ["IN_REVIEW", null, "Under review"],
  ["REJECTED", "PAID", "Rejected"],
] as const)("%s and %s -> %s", (status, paymentStatus, stage) => {
  expect(getPermitStage({ status, paymentStatus, currentStage: "x" })).toBe(
    stage,
  );
});

it("finds the newest comment in either order", () => {
  const entry = (comment: string | null, changedAt: string) => ({
    status: "REJECTED",
    stage: "",
    changedBy: null,
    comment,
    changedAt,
  });
  const history = [
    entry("old", "2026-12-01T10:00:00"),
    entry("new", "2026-12-02T10:00:00"),
    entry(null, "2026-12-03T10:00:00"),
  ];
  expect(getLastComment(history)).toBe("new");
  expect(getLastComment([...history].reverse())).toBe("new");
  expect(getLastComment(undefined)).toBeUndefined();
});

it("says when the permit was suspended or revoked", () => {
  const approved = {
    status: "APPROVED",
    paymentStatus: "PAID",
    currentStage: "APPROVED",
  } as const;
  expect(getPermitStage({ ...approved, permitStatus: "SUSPENDED" })).toBe(
    "Permit suspended",
  );
  expect(getPermitStage({ ...approved, permitStatus: "REVOKED" })).toBe(
    "Permit revoked",
  );
  expect(getPermitStage({ ...approved, permitStatus: "ACTIVE" })).toBe(
    "APPROVED",
  );
});
