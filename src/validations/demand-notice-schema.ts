import { z } from "zod";
import type {
  NoticeLineRequest,
  NoticeRequest,
  PayerOption,
} from "@/api/demand-notices/types";
import { proofRequired, todayISO, toAmount } from "@/lib/demand-notices";

const TWO_DECIMALS = /^\d+(\.\d{1,2})?$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** An amount typed in a form, kept as text until it is sent. */
const amount = (label: string, { required }: { required: boolean }) =>
  z
    .string()
    .trim()
    .refine((value) => !required || value !== "", `Enter the ${label}`)
    .refine(
      (value) => value === "" || TWO_DECIMALS.test(value.replace(/,/g, "")),
      `Enter the ${label} as a number with at most 2 decimals`,
    );

const text = (label: string, min: number, max: number) =>
  z
    .string()
    .trim()
    .min(min, `${label} must be at least ${min} characters`)
    .max(max, `${label} must be at most ${max} characters`);

export const NoticeLineSchema = z
  .object({
    mdaId: z.string().min(1, "Choose the MDA"),
    revenueHeadId: z.string().min(1, "Choose the revenue item"),
    description: z.string().trim().max(500, "At most 500 characters"),
    legalBasis: z
      .string()
      .trim()
      .min(1, "Give the law and section that impose this liability")
      .max(300, "At most 300 characters"),
    periodFrom: z.string().regex(DATE, "Choose the start of the period"),
    periodTo: z.string().regex(DATE, "Choose the end of the period"),
    principal: amount("principal", { required: true }).refine(
      (value) => value === "" || toAmount(value) > 0,
      "The principal must be more than 0",
    ),
    penalty: amount("penalty", { required: false }),
    interest: amount("interest", { required: false }),
  })
  .refine((line) => !line.periodFrom || line.periodTo >= line.periodFrom, {
    message: "The period cannot end before it starts",
    path: ["periodTo"],
  });

export type NoticeLineInputs = z.infer<typeof NoticeLineSchema>;

export const EMPTY_LINE: NoticeLineInputs = {
  mdaId: "",
  revenueHeadId: "",
  description: "",
  legalBasis: "",
  periodFrom: "",
  periodTo: "",
  principal: "",
  penalty: "",
  interest: "",
};

export const NoticeSchema = z
  .object({
    payer: z
      .custom<PayerOption | null>()
      .refine((payer) => !!payer?.id, "Choose the payer"),
    type: z.enum(["STANDARD", "CONSOLIDATED"]),
    payerAddress: z.string().trim().max(500, "At most 500 characters"),
    notes: z.string().trim().max(1000, "At most 1000 characters"),
    lines: z
      .array(NoticeLineSchema)
      .min(1, "Add at least one liability")
      .max(50, "A notice can have at most 50 liabilities"),
  })
  .superRefine((form, ctx) => {
    if (form.type !== "STANDARD") return;
    const first = form.lines[0]?.mdaId;
    form.lines.forEach((line, index) => {
      if (index > 0 && first && line.mdaId && line.mdaId !== first) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message:
            "A standard notice is for one MDA. Choose Consolidated (CDN) to bill several.",
          path: ["lines", index, "mdaId"],
        });
      }
    });
  });

export type NoticeInputs = z.infer<typeof NoticeSchema>;

const optionalAmount = (value: string) =>
  value.trim() === "" ? undefined : toAmount(value);
const optionalText = (value: string) => value.trim() || undefined;

export const toLineRequest = (line: NoticeLineInputs): NoticeLineRequest => ({
  mdaId: Number(line.mdaId),
  revenueHeadId: Number(line.revenueHeadId),
  description: optionalText(line.description),
  legalBasis: line.legalBasis.trim(),
  periodFrom: line.periodFrom,
  periodTo: line.periodTo,
  principal: toAmount(line.principal),
  penalty: optionalAmount(line.penalty),
  interest: optionalAmount(line.interest),
});

/** The body for `POST` and `PUT /api/demand-notices`. */
export const toNoticeRequest = (
  form: NoticeInputs,
  businessId?: number | null,
): NoticeRequest => ({
  payerId: form.payer!.id,
  businessId: businessId ?? undefined,
  type: form.type,
  payerAddress: optionalText(form.payerAddress),
  notes: optionalText(form.notes),
  lines: form.lines.map(toLineRequest),
});

/** A line as the API returned it, back into the form. */
export const fromLine = (line: {
  mdaId: number;
  revenueHeadId: number;
  description: string | null;
  legalBasis: string;
  periodFrom: string;
  periodTo: string;
  principal: number;
  penalty: number;
  interest: number;
}): NoticeLineInputs => ({
  mdaId: String(line.mdaId),
  revenueHeadId: String(line.revenueHeadId),
  description: line.description ?? "",
  legalBasis: line.legalBasis,
  periodFrom: line.periodFrom,
  periodTo: line.periodTo,
  principal: String(line.principal),
  penalty: line.penalty ? String(line.penalty) : "",
  interest: line.interest ? String(line.interest) : "",
});

/** A decision note: required with a minimum length, or optional. */
export const noteSchema = (required: boolean, min = 10, max = 500) =>
  z.object({
    note: required
      ? text("The note", min, max)
      : z
          .string()
          .trim()
          .max(max, `The note must be at most ${max} characters`),
  });

export type NoteInputs = { note: string };

export const RejectSchema = noteSchema(true, 10, 500);

export const ServiceSchema = z
  .object({
    method: z.string().min(1, "Choose how the notice was served"),
    servedAt: z.string().min(1, "Enter when it was served"),
    servedTo: text("Who received it", 1, 255),
    servedBy: z.string().trim().max(255, "At most 255 characters"),
    proof: z.string().trim().max(500, "At most 500 characters"),
  })
  .refine((form) => !proofRequired(form.method) || !!form.proof, {
    message:
      "Give the proof of service: a tracking number, waybill, photo or acknowledgement reference",
    path: ["proof"],
  })
  .refine((form) => !form.servedAt || new Date(form.servedAt) <= new Date(), {
    message: "The date of service cannot be in the future",
    path: ["servedAt"],
  });

export type ServiceInputs = z.infer<typeof ServiceSchema>;

export const RevisionSchema = z.object({
  reason: text("The reason", 10, 500),
});

export const AdjustmentSchema = z
  .object({
    type: z.enum(["WAIVER", "CONCESSION", "CANCELLATION"]),
    amount: z.string().trim(),
    lineNo: z.string(),
    reason: text("The reason", 10, 500),
    legalBasis: z.string().trim().max(300, "At most 300 characters"),
  })
  .superRefine((form, ctx) => {
    if (form.type === "CANCELLATION") return;
    if (
      !TWO_DECIMALS.test(form.amount.replace(/,/g, "")) ||
      toAmount(form.amount) <= 0
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Enter an amount more than 0, with at most 2 decimals",
        path: ["amount"],
      });
    }
    if (!form.legalBasis) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Give the law or approval that allows it",
        path: ["legalBasis"],
      });
    }
  });

export type AdjustmentInputs = z.infer<typeof AdjustmentSchema>;

export const ALL_LINES = "ALL";

export const toAdjustmentRequest = (form: AdjustmentInputs) =>
  form.type === "CANCELLATION"
    ? { type: form.type, reason: form.reason }
    : {
        type: form.type,
        amount: toAmount(form.amount),
        lineNo:
          form.lineNo && form.lineNo !== ALL_LINES
            ? Number(form.lineNo)
            : undefined,
        reason: form.reason,
        legalBasis: form.legalBasis,
      };

export const ObjectionRecordSchema = z.object({
  grounds: text("The grounds", 20, 2000),
  receivedOn: z
    .string()
    .regex(DATE, "Choose the day the letter reached the office")
    .refine((value) => value <= todayISO(), "The date cannot be in the future"),
});

export const PayerObjectionSchema = z.object({
  grounds: text("The grounds", 20, 2000),
});

export const ObjectionDecisionSchema = z.object({
  decision: z.enum(["UPHELD", "DISMISSED"], {
    errorMap: () => ({ message: "Choose upheld or dismissed" }),
  }),
  note: text("The reasons", 10, 1000),
});

export const EnforcementSchema = z.object({
  details: z.string().trim().max(1000, "At most 1000 characters"),
});

export const AuthoriseSchema = z.object({
  details: text("What is authorised", 10, 1000),
});

/** A part payment: blank pays the whole balance. */
export const paymentSchema = (balance: number) =>
  z.object({
    amount: z
      .string()
      .trim()
      .refine(
        (value) =>
          value === "" ||
          (TWO_DECIMALS.test(value.replace(/,/g, "")) && toAmount(value) > 0),
        "Enter an amount more than 0, with at most 2 decimals",
      )
      .refine(
        (value) => value === "" || toAmount(value) <= balance,
        "You cannot pay more than the balance",
      ),
  });
