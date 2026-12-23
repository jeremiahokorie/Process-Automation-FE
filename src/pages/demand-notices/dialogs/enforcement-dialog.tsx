import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import type { DemandNotice } from "@/api/demand-notices/types";
import { TextArea } from "@/components/ui/forms";
import { noticeLabel } from "@/lib/demand-notices";
import {
  AuthoriseSchema,
  EnforcementSchema,
} from "@/validations/demand-notice-schema";
import { formatDay } from "../components/format";
import useNoticeStep from "../use-notice-step";
import FormDialog from "./form-dialog";

type Stage = "REMINDER" | "FINAL_NOTICE" | "ENFORCEMENT";

const COPY: Record<Stage, { title: string; confirm: string; help: string }> = {
  REMINDER: {
    title: "Send a reminder",
    confirm: "Send reminder",
    help: "The payer is emailed a reminder of the balance. It can be sent more than once.",
  },
  FINAL_NOTICE: {
    title: "Send the final notice",
    confirm: "Send final notice",
    help: "The final notice is emailed to the payer and gives them a set number of days to pay. It can be sent only once.",
  },
  ENFORCEMENT: {
    title: "Authorise enforcement",
    confirm: "Authorise enforcement",
    help: "This authorises legal enforcement against the payer. Describe exactly what is authorised. It is recorded in the notice's history and the payer is emailed.",
  },
};

/** Reminder and final notice (staff), and authorising enforcement (super admins). */
export default function EnforcementDialog({
  notice,
  stage,
  onClose,
}: {
  notice: DemandNotice;
  stage: Stage;
  onClose: () => void;
}) {
  const { run, isPending, error } = useNoticeStep();
  const [confirmed, setConfirmed] = useState(stage !== "ENFORCEMENT");
  const authorising = stage === "ENFORCEMENT";
  const { control, handleSubmit } = useForm<{ details: string }>({
    resolver: zodResolver(authorising ? AuthoriseSchema : EnforcementSchema),
    defaultValues: { details: "" },
  });
  const copy = COPY[stage];

  return (
    <FormDialog
      title={`${copy.title}: ${noticeLabel(notice)}`}
      confirmLabel={copy.confirm}
      danger={authorising}
      disabled={!confirmed}
      isPending={isPending}
      error={error}
      onClose={onClose}
      onSubmit={handleSubmit(({ details }) =>
        authorising
          ? run(
              notice.id,
              "enforcement/authorise",
              { details: details.trim() },
              { success: "Enforcement authorised", onDone: onClose },
            )
          : run(
              notice.id,
              "enforcement",
              { stage, details: details.trim() || undefined },
              {
                success: (updated) =>
                  stage === "REMINDER"
                    ? "Reminder emailed to the payer"
                    : `Final notice emailed to the payer. They have until ${formatDay(updated.finalNoticeDeadline)} to pay.`,
                onDone: onClose,
              },
            ),
      )}
      description={
        <>
          <p>{copy.help}</p>
          {authorising && notice.finalNoticeDeadline && (
            <p>
              The final notice gave the payer until{" "}
              <strong>{formatDay(notice.finalNoticeDeadline)}</strong>.
            </p>
          )}
        </>
      }
    >
      <TextArea
        name="details"
        control={control}
        rows={4}
        label={authorising ? "What is authorised" : "Details (optional)"}
        asterik={authorising}
      />
      {authorising && (
        <label className="flex items-start gap-2 text-sm text-red-700">
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(event) => setConfirmed(event.target.checked)}
            className="mt-0.5 h-4 w-4 accent-red-700"
          />
          I confirm that enforcement against {notice.payerName} is authorised.
        </label>
      )}
    </FormDialog>
  );
}
