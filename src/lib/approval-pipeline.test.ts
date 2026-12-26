import { describe, expect, it } from "vitest";
import type { Inspection } from "@/api/inspection/types";
import {
  DELAY_DAYS,
  isDelayed,
  isPendingRequest,
  pendingOn,
  whoCanAct,
  stageLabel,
  toPipelineItem,
  waitedFor,
  waitingSince,
} from "./approval-pipeline";
import {
  OVERRIDE_MESSAGES,
  overrideFailure,
  OverrideSchema,
} from "@/validations/override-schema";

const NOW = new Date("2026-12-26T12:00:00");
const ins = (o: Partial<Inspection> = {}): Inspection => ({
  id: 1,
  sourceService: "COMMERCE_BUSINESS",
  applicantName: "Ada Obi",
  applicationType: "Business Registration",
  status: "PENDING",
  paymentStatus: "PAID",
  trackingReference: "TRK-1",
  assignedTo: null,
  notes: null,
  createdAt: "2026-12-10T09:00:00",
  updatedAt: "2026-12-24T09:00:00",
  stageEnteredAt: "2026-12-24T09:00:00",
  ...o,
});

describe("waiting time", () => {
  it("counts from the stage, or from submission on older applications", () => {
    expect(waitingSince(ins())).toBe("2026-12-24T09:00:00");
    expect(waitingSince(ins({ stageEnteredAt: null }))).toBe(
      "2026-12-10T09:00:00",
    );
  });

  it("reads as a relative time", () => {
    expect(waitedFor("2026-12-23T12:00:00", NOW)).toBe("3 days");
    expect(waitedFor("2026-12-26T07:00:00", NOW)).toBe("5 hours");
    expect(waitedFor(null, NOW)).toBe("—");
  });

  it(`flags more than ${DELAY_DAYS} days`, () => {
    expect(isDelayed("2026-12-19T12:00:00", NOW)).toBe(false);
    expect(isDelayed("2026-12-18T12:00:00", NOW)).toBe(true);
  });
});

describe("toPipelineItem", () => {
  it("waits on an officer, naming the one reviewing", () => {
    expect(toPipelineItem(ins(), NOW).waitingOnDetail).toBe(
      "Not picked up by an officer yet",
    );
    const item = toPipelineItem(
      ins({ status: "UNDER_REVIEW", assignedTo: "Chika Officer" }),
      NOW,
    );
    expect(item.waitingOn).toBe("Officer");
    expect(item.waitingOnDetail).toBe("Chika Officer is reviewing it");
  });

  it("waits on a super admin once reviewed or verified", () => {
    for (const status of ["REVIEWED", "VERIFIED"] as const) {
      const item = toPipelineItem(ins({ status }), NOW);
      expect(item.waitingOn).toBe("Super admin");
      expect(item.progress).toBe(75);
    }
  });

  it("skips payment when none is needed", () => {
    expect(
      toPipelineItem(ins({ paymentStatus: null }), NOW).stages.map(
        ({ state }) => state,
      ),
    ).toEqual(["done", "skipped", "current", "todo"]);
  });

  it("uses the stage time for the delay", () => {
    expect(
      toPipelineItem(ins({ stageEnteredAt: "2026-12-01T09:00:00" }), NOW)
        .delayed,
    ).toBe(true);
    expect(toPipelineItem(ins(), NOW).delayed).toBe(false);
  });
});

describe("isPendingRequest", () => {
  it("is paid and undecided", () => {
    expect(isPendingRequest(ins())).toBe(true);
    expect(isPendingRequest(ins({ paymentStatus: null }))).toBe(true);
    expect(isPendingRequest(ins({ paymentStatus: "UNPAID" }))).toBe(false);
    for (const status of ["APPROVED", "REJECTED", "CANCELLED"] as const) {
      expect(isPendingRequest(ins({ status }))).toBe(false);
    }
  });
});

describe("OverrideSchema", () => {
  const first = (values: unknown) => {
    const result = OverrideSchema.safeParse(values);
    return result.success
      ? null
      : Object.fromEntries(
          Object.entries(result.error.formErrors.fieldErrors).map(([k, v]) => [
            k,
            v?.[0],
          ]),
        );
  };

  it("needs a decision", () => {
    expect(first({ reason: "Every document is in order" })).toEqual({
      decision: OVERRIDE_MESSAGES.noDecision,
    });
    expect(
      first({ decision: "", reason: "Every document is in order" }),
    ).toEqual({
      decision: OVERRIDE_MESSAGES.noDecision,
    });
  });

  it("needs a 10 to 500 character reason, counted after trimming", () => {
    expect(first({ decision: "APPROVED", reason: "   " })).toEqual({
      reason: OVERRIDE_MESSAGES.reasonEmpty,
    });
    expect(first({ decision: "APPROVED", reason: "  too short " })).toEqual({
      reason: "Give the reason for overriding in at least 10 characters",
    });
    expect(first({ decision: "REJECTED", reason: "x".repeat(501) })).toEqual({
      reason: "The reason must be 500 characters or fewer",
    });
  });

  it("sends the reason trimmed", () => {
    expect(
      OverrideSchema.parse({
        decision: "APPROVED",
        reason: "  Inspected in person  ",
      }),
    ).toEqual({ decision: "APPROVED", reason: "Inspected in person" });
  });
});

describe("overrideFailure", () => {
  it("reloads on 409, leaves on 403, keeps the dialog otherwise", () => {
    expect(overrideFailure(409)).toBe("reload");
    expect(overrideFailure(403)).toBe("leave");
    for (const status of [400, 402, 404, 500, undefined]) {
      expect(overrideFailure(status)).toBe("keep");
    }
  });
});

describe("stageLabel", () => {
  it("names the override stages", () => {
    expect(stageLabel("OVERRIDE_APPROVED")).toBe("Approved by override");
    expect(stageLabel("OVERRIDE_REJECTED")).toBe("Rejected by override");
    expect(stageLabel("PAYMENT_CONFIRMED")).toBe("PAYMENT CONFIRMED");
  });
});

describe("whoCanAct and pendingOn", () => {
  const permissions = [
    { id: 1, value: "INSP_R" },
    { id: 2, value: "INSP_W" },
    { id: 3, value: "INSP_A" },
  ];
  const roles = [
    { value: "OFFICER", permissionIds: [1, 2] },
    { value: "STAFF", permissionIds: [3] },
    { value: "VIEWER", permissionIds: [1] },
    { value: "USER", permissionIds: null },
    { value: "SUPERADMIN", permissionIds: [] },
    { value: "GLOBALADMIN", permissionIds: null },
  ];
  const users = [
    { firstName: "Obi", lastName: "Okafor", roles: ["OFFICER"] },
    { firstName: "Ada", lastName: "Eze", roles: ["STAFF", "USER"] },
    { firstName: "Vic", lastName: "Viewer", roles: ["VIEWER"] },
    { firstName: "Chika", lastName: "Citizen", roles: ["USER"] },
    { email: "boss@x.yz", roles: ["SUPERADMIN"] },
    {
      firstName: "Gloria",
      lastName: "Admin",
      roles: ["GLOBALADMIN", "SUPERADMIN"],
    },
  ];
  const who = whoCanAct(users, roles, permissions);

  it("finds reviewers by permission, and approvers by role", () => {
    expect(who.reviewers).toEqual(["Ada Eze", "Obi Okafor"]);
    expect(who.approvers).toEqual(["boss@x.yz", "Gloria Admin"]);
  });

  it("names the officer reviewing it, or who can take it", () => {
    expect(
      pendingOn(ins({ status: "UNDER_REVIEW", assignedTo: "Obi Okafor" }), who),
    ).toEqual({ title: "Officer reviewing it", names: ["Obi Okafor"] });
    expect(pendingOn(ins({ status: "PENDING" }), who)).toEqual({
      title: "Officers who can review",
      names: ["Ada Eze", "Obi Okafor"],
    });
    expect(pendingOn(ins({ status: "UNDER_REVIEW" }), who).title).toBe(
      "Officers who can review",
    );
    expect(pendingOn(ins({ status: "VERIFIED" }), who)).toEqual({
      title: "Super admins (final approval)",
      names: ["boss@x.yz", "Gloria Admin"],
    });
  });
});
