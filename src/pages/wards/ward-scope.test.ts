import { expect, it } from "vitest";
import { getWardFilter, getWardScope } from "./ward-scope";

it("gives super admins and admins every ward", () => {
  expect(getWardScope(["SUPERADMIN"], "w1")).toEqual({ kind: "all" });
  expect(getWardScope(["WARD_LEADER", "ADMIN"], "w1")).toEqual({ kind: "all" });
});

it("limits representatives and ward leaders to their own ward", () => {
  for (const role of ["REPRESENTATIVE", "WARD_LEADER"]) {
    const scope = getWardScope(["USER", role], "w1");
    expect(scope).toEqual({ kind: "ward", wardId: "w1" });
    // Whatever ward they choose.
    expect(getWardFilter(scope, "w2")).toBe("w1");
  }
  expect(getWardScope(["WARD_LEADER"], "")).toEqual({ kind: "unlinked" });
});

it("leaves the filter to the user who sees every ward", () => {
  expect(getWardFilter({ kind: "all" }, "")).toBeUndefined();
  expect(getWardFilter({ kind: "all" }, "w2")).toBe("w2");
});
