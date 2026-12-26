import { describe, expect, it } from "vitest";
import type { TrackingHistoryEntry } from "@/api/tracking/types";
import { applicationProgress } from "./application-progress";

const h = (
  stage: string,
  changedAt: string,
  comment: string | null = null,
): TrackingHistoryEntry => ({
  status: "PENDING",
  stage,
  changedBy: "System",
  comment,
  changedAt,
});
const app = (o: Record<string, unknown> = {}) => ({
  status: "PENDING" as const,
  currentStage: "APPLICATION_SUBMITTED",
  paymentStatus: "PAID" as const,
  permitAvailable: false,
  permitStatus: null,
  permitStatusReason: null,
  submittedAt: "2026-12-01T09:00:00",
  history: [h("APPLICATION_SUBMITTED", "2026-12-01T09:00:00")],
  ...o,
});
const states = (o: Record<string, unknown>) =>
  applicationProgress(app(o) as never).steps.map(({ state }) => state);

describe("applicationProgress", () => {
  it("waits for payment while unpaid", () => {
    const p = applicationProgress(app({ paymentStatus: "UNPAID" }) as never);
    expect(p.steps.map(({ state }) => state)).toEqual([
      "done",
      "current",
      "todo",
      "todo",
      "todo",
    ]);
    expect(p.headline).toBe("Waiting for your payment");
    expect(p.tone).toBe("warning");
  });

  it("is with the reviewing officer once paid", () => {
    const p = applicationProgress(
      app({
        status: "IN_REVIEW",
        currentStage: "UNDER_REVIEW",
        history: [
          h("APPLICATION_SUBMITTED", "2026-12-01T09:00:00"),
          h("PAYMENT_CONFIRMED", "2026-12-01T10:00:00"),
          h("UNDER_REVIEW", "2026-12-02T09:00:00"),
        ],
      }) as never,
    );
    expect(p.steps.map(({ state }) => state)).toEqual([
      "done",
      "done",
      "current",
      "todo",
      "todo",
    ]);
    expect(p.steps[1].date).toBe("2026-12-01T10:00:00");
    expect(p.steps[2].note).toBe("An officer is reviewing your documents.");
    expect(p.headline).toBe("Your documents are being reviewed");
  });

  it("moves to inspection after review, then final approval after verification", () => {
    expect(states({ status: "IN_REVIEW", currentStage: "REVIEWED" })).toEqual([
      "done",
      "done",
      "done",
      "current",
      "todo",
    ]);
    expect(states({ status: "IN_REVIEW", currentStage: "VERIFIED" })).toEqual([
      "done",
      "done",
      "done",
      "done",
      "current",
    ]);
  });

  it("says the permit has been issued once approved, override included", () => {
    for (const stage of ["APPROVED", "OVERRIDE_APPROVED"]) {
      const p = applicationProgress(
        app({
          status: "APPROVED",
          currentStage: stage,
          permitAvailable: true,
        }) as never,
      );
      expect(p.steps.every(({ state }) => state === "done")).toBe(true);
      expect(p.headline).toBe("Your permit has been issued");
      expect(p.tone).toBe("success");
      expect(p.steps[4].note).toBe("Your permit has been issued.");
    }
  });

  it("marks where a rejection happened, with the reason", () => {
    const p = applicationProgress(
      app({
        status: "REJECTED",
        currentStage: "REJECTED",
        history: [
          h("APPLICATION_SUBMITTED", "2026-12-01T09:00:00"),
          h("PAYMENT_CONFIRMED", "2026-12-01T10:00:00"),
          h("UNDER_REVIEW", "2026-12-02T09:00:00"),
          h("REJECTED", "2026-12-03T09:00:00", "The tax clearance has expired"),
        ],
      }) as never,
    );
    expect(p.steps.map(({ state }) => state)).toEqual([
      "done",
      "done",
      "failed",
      "todo",
      "todo",
    ]);
    expect(p.steps[2].note).toBe(
      "Your application was rejected at this stage: The tax clearance has expired",
    );
    expect(p.headline).toBe("Your application was rejected");
  });

  it("does not guess where a rejection happened without the history", () => {
    const p = applicationProgress(
      app({
        status: "REJECTED",
        currentStage: "REJECTED",
        history: undefined,
      }) as never,
    );
    expect(p.steps.some(({ state }) => state === "failed")).toBe(false);
    expect(p.headline).toBe("Your application was rejected");
  });

  it("skips payment when none is needed", () => {
    expect(states({ paymentStatus: null })[1]).toBe("skipped");
  });

  it("shows a suspended permit", () => {
    const p = applicationProgress(
      app({
        status: "APPROVED",
        currentStage: "APPROVED",
        permitStatus: "SUSPENDED",
        permitStatusReason: "Inspection pending",
      }) as never,
    );
    expect(p.steps[4].state).toBe("failed");
    expect(p.headline).toBe("Your permit is suspended: Inspection pending");
    expect(p.tone).toBe("danger");
  });
});
