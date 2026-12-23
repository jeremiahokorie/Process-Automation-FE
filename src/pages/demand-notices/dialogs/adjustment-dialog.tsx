import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import type { AdjustmentType, DemandNotice } from "@/api/demand-notices/types";
import { SelectField, TextArea, TextField } from "@/components/ui/forms";
import {
  adjustmentLimit,
  formatNaira,
  noticeLabel,
} from "@/lib/demand-notices";
import {
  ALL_LINES,
  AdjustmentInputs,
  AdjustmentSchema,
  toAdjustmentRequest,
} from "@/validations/demand-notice-schema";
import useNoticeStep from "../use-notice-step";
import FormDialog from "./form-dialog";

const COPY: Record<AdjustmentType, { title: string; help: string }> = {
  WAIVER: {
    title: "Request a waiver",
    help: "A waiver relieves penalty and interest only, never the principal. A super admin must approve it.",
  },
  CONCESSION: {
    title: "Request a concession",
    help: "A concession reduces anything still owed, principal included. A super admin must approve it.",
  },
  CANCELLATION: {
    title: "Request cancellation",
    help: "Cancelling withdraws the whole notice. It is only possible while nothing has been paid; otherwise use a concession. A super admin must approve it.",
  },
};

/** Asks a super admin to reduce or cancel a notice. One request at a time. */
export default function AdjustmentDialog({
  notice,
  type,
  onClose,
}: {
  notice: DemandNotice;
  type: AdjustmentType;
  onClose: () => void;
}) {
  const { run, isPending, error } = useNoticeStep();
  const { control, handleSubmit, watch } = useForm<AdjustmentInputs>({
    resolver: zodResolver(AdjustmentSchema),
    defaultValues: {
      type,
      amount: "",
      lineNo: ALL_LINES,
      reason: "",
      legalBasis: "",
    },
  });
  const lineNo = watch("lineNo");
  const limit = adjustmentLimit(
    notice,
    type,
    lineNo && lineNo !== ALL_LINES ? Number(lineNo) : undefined,
  );
  const lineOptions = [
    { value: ALL_LINES, label: "Spread over the liabilities in order" },
    ...notice.lines.map((line) => ({
      value: String(line.lineNo),
      label: `${line.lineNo}. ${line.mdaName}: ${line.revenueHeadName}`,
    })),
  ];

  return (
    <FormDialog
      title={`${COPY[type].title} on ${noticeLabel(notice)}`}
      confirmLabel="Send for approval"
      danger={type === "CANCELLATION"}
      isPending={isPending}
      error={error}
      onClose={onClose}
      onSubmit={handleSubmit((form) =>
        run(notice.id, "adjustments", toAdjustmentRequest(form), {
          success: "Request sent for a super admin's decision",
          onDone: onClose,
        }),
      )}
      description={<p>{COPY[type].help}</p>}
    >
      {type !== "CANCELLATION" && (
        <>
          <div>
            <SelectField
              name="lineNo"
              control={control}
              label="Liability"
              options={lineOptions}
            />
          </div>
          <div>
            <TextField
              id="amount"
              name="amount"
              control={control}
              label="Amount (₦)"
              inputMode="decimal"
              placeholder="0.00"
            />
            <p className="mt-1 text-sm text-slate-600" aria-live="polite">
              {type === "WAIVER"
                ? "At most the unpaid penalty and interest: "
                : "At most the amount still owed: "}
              <strong>{formatNaira(limit)}</strong>
            </p>
          </div>
          <div>
            <TextField
              id="legalBasis"
              name="legalBasis"
              control={control}
              label="Legal basis"
              placeholder="The law or approval that allows it"
            />
          </div>
        </>
      )}
      <TextArea
        name="reason"
        control={control}
        rows={3}
        label="Reason"
        asterik
      />
    </FormDialog>
  );
}
