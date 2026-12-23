import { describe, expect, it } from "vitest";
import {
  demandNoticeRef,
  formatCell,
  formatTotal,
  isStatus,
} from "./format-cell";

it.each([
  ["Applicant", null, "—"],
  ["Submitted", "2026-12-14T15:30:00", "14th December, 2026 3:30 PM"],
  ["Visit date", "2026-12-14", "14th December, 2026"],
  ["Amount (NGN)", 15000.5, "₦15,000.50"],
  ["Amount (NGN)", "15000", "₦15,000.00"],
  ["Amount (NGN)", 0, "₦0.00"],
  ["Records", 1200, "1200"],
  ["Reference", "TRK-1", "TRK-1"],
])("%s: %s -> %s", (column, value, text) => {
  expect(formatCell(column, value)).toBe(text);
});

it("formats totals as money or counts", () => {
  expect(formatTotal("Total received (NGN)", 204000.5)).toBe("₦204,000.50");
  expect(formatTotal("Applications", 1200)).toBe("1,200");
});

it("recognises status columns", () => {
  expect(isStatus("Payment status")).toBe(true);
  expect(isStatus("Status comment")).toBe(false);
});

describe("demandNoticeRef", () => {
  const columns = ["Payment Reference", "Application", "Service"];
  it("finds the notice number of a demand notice payment", () => {
    expect(
      demandNoticeRef(
        columns,
        ["PAY-1", "CDN-2026-000001", "Demand Notice"],
        1,
      ),
    ).toBe("CDN-2026-000001");
  });
  it("leaves applications and other columns alone", () => {
    expect(
      demandNoticeRef(columns, ["PAY-1", "TRK-1", "Business Registration"], 1),
    ).toBeUndefined();
    expect(
      demandNoticeRef(
        columns,
        ["PAY-1", "CDN-2026-000001", "Demand Notice"],
        0,
      ),
    ).toBeUndefined();
  });
});
