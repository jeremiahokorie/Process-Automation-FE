import { describe, expect, it } from "vitest";
import {
  getPaymentPeriods,
  getReceivedTotal,
  summariseAllApplications,
  summariseMyApplications,
} from "./dashboard-stats";

describe("summariseMyApplications", () => {
  it("counts in-progress statuses as pending", () => {
    expect(
      summariseMyApplications({
        total: 9,
        actionRequiredCount: 1,
        statusCounts: {
          PENDING: 2,
          IN_REVIEW: 1,
          ACTION_REQUIRED: 1,
          APPROVED: 3,
          REJECTED: 1,
          CANCELLED: 1,
        },
      }),
    ).toEqual({ total: 9, pending: 4, approved: 3, rejected: 1 });
  });

  it("is all zeros before the summary loads", () => {
    expect(summariseMyApplications(undefined)).toEqual({
      total: 0,
      pending: 0,
      approved: 0,
      rejected: 0,
    });
  });
});

describe("summariseAllApplications", () => {
  it("adds up the same services as the total", () => {
    expect(
      summariseAllApplications({
        totalRegisteredApplications: 40,
        pendingBusinessRegistration: 1,
        pendingHealthFacilities: 2,
        pendingSchools: 3,
        totalApprovedBusiness: 4,
        approvedEnvironmental: 5,
        approvedHealthFacilities: 6,
        approvedSchools: 7,
        totalRejectedBusiness: 1,
        totalRejectedEnvironmental: 1,
        rejectedHealthFacilities: 1,
        rejectedSchools: 1,
        // Land is not part of the total.
        pendingCofO: 50,
      }),
    ).toEqual({ total: 40, pending: 6, approved: 22, rejected: 4 });
  });
});

describe("getPaymentPeriods", () => {
  it("covers today, the month so far and all time", () => {
    const periods = getPaymentPeriods(new Date(2026, 11, 5, 23, 30));
    expect(
      periods.map(({ startDate, endDate }) => [startDate, endDate]),
    ).toEqual([
      ["2026-12-05", "2026-12-05"],
      ["2026-12-01", "2026-12-05"],
      [undefined, undefined],
    ]);
  });
});

describe("getReceivedTotal", () => {
  it("reads the received total", () => {
    expect(getReceivedTotal({ "Total received (NGN)": 15000 })).toBe(15000);
    expect(getReceivedTotal({})).toBe(0);
    expect(getReceivedTotal(undefined)).toBe(0);
  });
});
