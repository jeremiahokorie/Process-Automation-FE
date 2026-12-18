import { describe, expect, it } from "vitest";
import { getSourceOptions, toReportFilters } from "./report-filters";

describe("getSourceOptions", () => {
  it("offers applicants only their own two reports", () => {
    expect(getSourceOptions(false).map(({ value }) => value)).toEqual([
      "APPLICATIONS",
      "PAYMENTS",
    ]);
    expect(getSourceOptions(true)).toHaveLength(5);
  });
});

describe("toReportFilters", () => {
  it("leaves out empty filters and 'All'", () => {
    expect(
      toReportFilters(
        {
          source: "APPLICATIONS",
          status: "ALL",
          serviceType: "ALL",
          paymentStatus: "",
          startDate: "",
        },
        true,
      ),
    ).toEqual({ source: "APPLICATIONS" });
  });

  it("drops filters that do not apply to the source", () => {
    const raw = {
      status: "SUCCESS",
      serviceType: "SCHOOL_REG",
      paymentStatus: "PAID",
    };
    expect(toReportFilters({ ...raw, source: "PAYMENTS" }, true)).toEqual({
      source: "PAYMENTS",
      status: "SUCCESS",
      serviceType: "SCHOOL_REG",
    });
    expect(toReportFilters({ ...raw, source: "COMMERCE" }, true)).toEqual({
      source: "COMMERCE",
    });
  });

  it("keeps userId for admins only", () => {
    const raw = { source: "PAYMENTS", userId: "7" };
    expect(toReportFilters(raw, true)).toEqual(raw);
    expect(toReportFilters(raw, false)).toEqual({ source: "PAYMENTS" });
  });

  it("refuses a missing or unavailable source", () => {
    expect(toReportFilters({}, true)).toBeNull();
    expect(toReportFilters({ source: "WARD_ACTIVITY" }, false)).toBeNull();
  });

  it("drops dates that are not real", () => {
    expect(
      toReportFilters(
        { source: "PAYMENTS", startDate: "2026-02-31", endDate: "2026-02-28" },
        true,
      ),
    ).toEqual({ source: "PAYMENTS", endDate: "2026-02-28" });
  });
});
