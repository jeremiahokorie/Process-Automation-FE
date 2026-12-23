import { describe, expect, it } from "vitest";
import {
  adjustmentLimit,
  enforcementBlocker,
  findNoticeNumber,
  grandTotal,
  historyLabel,
  isAddressError,
  isOwnWork,
  lineTotal,
  noticeLabel,
  noticePromptKey,
  payableNotices,
  proofRequired,
  todayISO,
} from "./demand-notices";

const notice = {
  balance: 1700,
  lines: [
    // 1000 principal + 200 penalty + 100 interest, 50 already waived, 0 paid.
    { lineNo: 1, penalty: 200, interest: 100, waived: 50, balance: 1250 },
    // Penalty and interest of 300, but only 450 still owed and none waived.
    { lineNo: 2, penalty: 250, interest: 50, waived: 0, balance: 450 },
  ],
};

describe("noticeLabel", () => {
  it("shows the number once issued and Draft #id before", () => {
    expect(noticeLabel({ id: 7, noticeNumber: "CDN-2026-000001" })).toBe(
      "CDN-2026-000001",
    );
    expect(noticeLabel({ id: 7, noticeNumber: null })).toBe("Draft #7");
  });
});

describe("line totals", () => {
  it("adds principal, penalty and interest, treating blanks as 0", () => {
    expect(
      lineTotal({ principal: "1000.10", penalty: "", interest: "0.2" }),
    ).toBe(1000.3);
    expect(
      grandTotal([
        { principal: "0.1", penalty: "0.2" },
        { principal: "1,000", interest: "0.7" },
      ]),
    ).toBe(1001);
  });
});

describe("adjustmentLimit", () => {
  it("limits a waiver to the unpaid penalty and interest", () => {
    expect(adjustmentLimit(notice, "WAIVER", 1)).toBe(250);
    expect(adjustmentLimit(notice, "WAIVER", 2)).toBe(300);
    expect(adjustmentLimit(notice, "WAIVER")).toBe(550);
  });

  it("never lets a waiver exceed what the line still owes", () => {
    const paidDown = {
      balance: 100,
      lines: [
        { lineNo: 1, penalty: 200, interest: 100, waived: 0, balance: 100 },
      ],
    };
    expect(adjustmentLimit(paidDown, "WAIVER", 1)).toBe(100);
  });

  it("limits a concession to the balance", () => {
    expect(adjustmentLimit(notice, "CONCESSION")).toBe(1700);
    expect(adjustmentLimit(notice, "CONCESSION", 2)).toBe(450);
    expect(adjustmentLimit(notice, "CANCELLATION")).toBe(0);
  });
});

describe("messages", () => {
  it("finds the notice a duplicate liability is already billed on", () => {
    expect(
      findNoticeNumber(
        "Liability 1 is already billed to this payer on DN-2026-000012 (Land use). Revise that notice instead",
      ),
    ).toBe("DN-2026-000012");
    expect(findNoticeNumber("already billed on CDN-2026-000003.")).toBe(
      "CDN-2026-000003",
    );
    expect(findNoticeNumber("Something else")).toBeUndefined();
  });

  it("recognises the missing address error", () => {
    expect(
      isAddressError("The payer has no address on record. Enter the address"),
    ).toBe(true);
    expect(isAddressError("Payer not found")).toBe(false);
  });

  it("labels history actions, including unknown ones", () => {
    expect(historyLabel("CREATED")).toBe("Created");
    expect(historyLabel("OBJECTION_FILED")).toBe("Objection filed");
    expect(historyLabel("ENFORCEMENT_AUTHORISED")).toBe(
      "Enforcement authorised",
    );
    expect(historyLabel("SOMETHING_NEW")).toBe("Something new");
  });
});

describe("rules", () => {
  it("needs proof for every service method but personal and email", () => {
    expect(proofRequired("PERSONAL")).toBe(false);
    expect(proofRequired("EMAIL")).toBe(false);
    expect(proofRequired("REGISTERED_POST")).toBe(true);
    expect(proofRequired("SUBSTITUTED")).toBe(true);
    expect(proofRequired("")).toBe(false);
  });

  it("knows the signed-in user's own work, ignoring case", () => {
    expect(isOwnWork("Ada Obi", "ada obi")).toBe(true);
    expect(isOwnWork("Ada Obi", "Chika Eze", null)).toBe(false);
    expect(isOwnWork("", "")).toBe(false);
  });

  it("formats today as a local date", () => {
    expect(todayISO(new Date(2026, 0, 5, 23, 30))).toBe("2026-01-05");
  });
});

describe("enforcementBlocker", () => {
  const live = {
    status: "SERVED" as const,
    balance: 100,
    service: { servedAt: "2026-04-01T10:00:00" } as never,
    enforceableFrom: "2026-05-03",
    objections: [],
    adjustments: [],
    actions: ["REVISE"] as never[],
  };

  it("explains each reason in the API's order", () => {
    expect(
      enforcementBlocker({ ...live, service: null }, "2026-06-01"),
    ).toMatch(/Record service/);
    expect(enforcementBlocker(live, "2026-05-02")).toBe(
      "The payment and objection periods have not ended. Enforcement steps are possible from 2026-05-03",
    );
    expect(
      enforcementBlocker(
        { ...live, objections: [{ status: "PENDING" }] as never[] },
        "2026-06-01",
      ),
    ).toMatch(/objection must be decided/);
    expect(
      enforcementBlocker(
        { ...live, adjustments: [{ status: "PENDING" }] as never[] },
        "2026-06-01",
      ),
    ).toMatch(/waiting for a decision/);
    expect(enforcementBlocker({ ...live, actions: [] }, "2026-06-01")).toMatch(
      /revision/,
    );
    expect(enforcementBlocker(live, "2026-05-03")).toBeNull();
  });

  it("does not enforce a settled notice", () => {
    expect(
      enforcementBlocker({ ...live, status: "SETTLED" }, "2026-06-01"),
    ).toMatch(/still owed/);
  });
});

describe("payableNotices", () => {
  const n = (
    noticeNumber: string | null,
    status: string,
    balance: number,
    dueDate: string | null = null,
    overdue = false,
  ) => ({ noticeNumber, status: status as never, balance, dueDate, overdue });

  it("keeps issued notices that are still owed, most urgent first", () => {
    const list = [
      n("DN-1", "SERVED", 100, "2026-12-30"),
      n("DN-2", "ISSUED", 50),
      n("DN-3", "PART_PAID", 10, "2026-12-01", true),
      n("DN-4", "SERVED", 5, "2026-12-24"),
    ];
    expect(payableNotices(list).map((x) => x.noticeNumber)).toEqual([
      "DN-3",
      "DN-4",
      "DN-1",
      "DN-2",
    ]);
  });

  it("leaves out settled, closed, unpaid-nothing and unnumbered notices", () => {
    const list = [
      n("DN-1", "SETTLED", 0),
      n("DN-2", "SUPERSEDED", 100),
      n("DN-3", "CANCELLED", 100),
      n("DN-4", "SERVED", 0),
      n(null, "ISSUED", 100),
    ];
    expect(payableNotices(list)).toEqual([]);
  });
});

describe("noticePromptKey", () => {
  it("changes with the sign-in and with the notices, not their order", () => {
    const key = noticePromptKey("token-abcdefghijklmnop", ["DN-2", "DN-1"]);
    expect(key).toBe(
      noticePromptKey("token-abcdefghijklmnop", ["DN-1", "DN-2"]),
    );
    expect(key).not.toBe(
      noticePromptKey("token-zzzzzzzzzzzzzzzz", ["DN-1", "DN-2"]),
    );
    expect(key).not.toBe(
      noticePromptKey("token-abcdefghijklmnop", ["DN-1", "DN-2", "DN-3"]),
    );
  });
});
