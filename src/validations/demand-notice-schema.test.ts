import { describe, expect, it } from "vitest";
import {
  AdjustmentSchema,
  EMPTY_LINE,
  NoticeSchema,
  ServiceSchema,
  paymentSchema,
  toAdjustmentRequest,
  toNoticeRequest,
} from "./demand-notice-schema";

const payer = {
  id: 4,
  name: "Chika Eze",
  email: "c@example.com",
  phone: null,
  absin: "AB1",
  address: "1 Main St",
};

const line = (mdaId: string, revenueHeadId = "9") => ({
  ...EMPTY_LINE,
  mdaId,
  revenueHeadId,
  legalBasis: "Revenue Administration Law 2020, s.12",
  periodFrom: "2026-01-01",
  periodTo: "2026-12-31",
  principal: "1000",
  penalty: "50.5",
});

const form = (type: "STANDARD" | "CONSOLIDATED", lines = [line("1")]) => ({
  payer,
  type,
  payerAddress: "",
  notes: "",
  lines,
});

describe("NoticeSchema", () => {
  it("accepts a valid standard notice and builds the request", () => {
    const parsed = NoticeSchema.parse(form("STANDARD"));
    expect(toNoticeRequest(parsed)).toEqual({
      payerId: 4,
      businessId: undefined,
      type: "STANDARD",
      payerAddress: undefined,
      notes: undefined,
      lines: [
        {
          mdaId: 1,
          revenueHeadId: 9,
          description: undefined,
          legalBasis: "Revenue Administration Law 2020, s.12",
          periodFrom: "2026-01-01",
          periodTo: "2026-12-31",
          principal: 1000,
          penalty: 50.5,
          interest: undefined,
        },
      ],
    });
  });

  it("refuses a standard notice with two MDAs", () => {
    const result = NoticeSchema.safeParse(
      form("STANDARD", [line("1"), line("2")]),
    );
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].path).toEqual(["lines", 1, "mdaId"]);
  });

  it("lets a consolidated notice bill several MDAs", () => {
    expect(
      NoticeSchema.safeParse(form("CONSOLIDATED", [line("1"), line("2")]))
        .success,
    ).toBe(true);
  });

  it("needs the legal basis, a positive principal and at most 2 decimals", () => {
    const bad = { ...line("1"), legalBasis: "", principal: "10.555" };
    const result = NoticeSchema.safeParse(form("STANDARD", [bad]));
    const paths = result.error?.issues.map((issue) => issue.path.join("."));
    expect(paths).toContain("lines.0.legalBasis");
    expect(paths).toContain("lines.0.principal");
  });

  it("refuses a period that ends before it starts", () => {
    const bad = { ...line("1"), periodTo: "2025-12-31" };
    const result = NoticeSchema.safeParse(form("STANDARD", [bad]));
    expect(result.error?.issues[0].path.join(".")).toBe("lines.0.periodTo");
  });

  it("needs a payer", () => {
    const result = NoticeSchema.safeParse({ ...form("STANDARD"), payer: null });
    expect(result.error?.issues[0].path).toEqual(["payer"]);
  });
});

describe("ServiceSchema", () => {
  const base = {
    method: "REGISTERED_POST",
    servedAt: "2026-01-02T10:00",
    servedTo: "Chika Eze, manager",
    servedBy: "",
    proof: "",
  };

  it("needs proof for registered post but not personal service", () => {
    expect(ServiceSchema.safeParse(base).success).toBe(false);
    expect(ServiceSchema.safeParse({ ...base, proof: "RR123NG" }).success).toBe(
      true,
    );
    expect(
      ServiceSchema.safeParse({ ...base, method: "PERSONAL" }).success,
    ).toBe(true);
  });

  it("refuses a date in the future", () => {
    const result = ServiceSchema.safeParse({
      ...base,
      method: "PERSONAL",
      servedAt: "2999-01-01T10:00",
    });
    expect(result.error?.issues[0].path).toEqual(["servedAt"]);
  });
});

describe("AdjustmentSchema", () => {
  it("needs an amount and legal basis for a waiver, not for a cancellation", () => {
    const waiver = {
      type: "WAIVER" as const,
      amount: "",
      lineNo: "ALL",
      reason: "Hardship shown by the payer",
      legalBasis: "",
    };
    const paths = AdjustmentSchema.safeParse(waiver).error?.issues.map(
      (issue) => issue.path[0],
    );
    expect(paths).toEqual(["amount", "legalBasis"]);
    expect(
      AdjustmentSchema.safeParse({ ...waiver, type: "CANCELLATION" }).success,
    ).toBe(true);
  });

  it("sends no amount or line for a cancellation, and the line only when chosen", () => {
    expect(
      toAdjustmentRequest({
        type: "CANCELLATION",
        amount: "5",
        lineNo: "1",
        reason: "Billed in error twice",
        legalBasis: "x",
      }),
    ).toEqual({ type: "CANCELLATION", reason: "Billed in error twice" });
    expect(
      toAdjustmentRequest({
        type: "WAIVER",
        amount: "100",
        lineNo: "ALL",
        reason: "Hardship shown by the payer",
        legalBasis: "s.12",
      }).lineNo,
    ).toBeUndefined();
  });
});

describe("paymentSchema", () => {
  it("allows blank (the whole balance) or a part up to the balance", () => {
    const schema = paymentSchema(500);
    expect(schema.safeParse({ amount: "" }).success).toBe(true);
    expect(schema.safeParse({ amount: "200.50" }).success).toBe(true);
    expect(schema.safeParse({ amount: "500.01" }).success).toBe(false);
    expect(schema.safeParse({ amount: "0" }).success).toBe(false);
  });
});
