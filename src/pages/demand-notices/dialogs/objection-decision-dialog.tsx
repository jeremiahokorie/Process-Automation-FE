import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import type { Objection } from "@/api/demand-notices/types";
import { TextArea } from "@/components/ui/forms";
import { cn } from "@/lib/utils";
import { ObjectionDecisionSchema } from "@/validations/demand-notice-schema";
import useNoticeStep from "../use-notice-step";
import FormDialog from "./form-dialog";

const CHOICES = [
  {
    value: "UPHELD",
    label: "Upheld",
    help: "The notice will not be enforced; revise or cancel it.",
  },
  {
    value: "DISMISSED",
    label: "Dismissed",
    help: "The amount remains due and enforcement may continue after the periods.",
  },
] as const;

interface Inputs {
  decision: "UPHELD" | "DISMISSED";
  note: string;
}

/** A super admin decides an objection, giving reasons the payer is emailed. */
export default function ObjectionDecisionDialog({
  objection,
  onClose,
}: {
  objection: Objection;
  onClose: () => void;
}) {
  const { run, isPending, error } = useNoticeStep();
  const { control, handleSubmit } = useForm<Inputs>({
    resolver: zodResolver(ObjectionDecisionSchema),
    defaultValues: { note: "" },
  });
  return (
    <FormDialog
      title={`Decide the objection${objection.noticeNumber ? ` to ${objection.noticeNumber}` : ""}`}
      confirmLabel="Record decision"
      isPending={isPending}
      error={error}
      onClose={onClose}
      onSubmit={handleSubmit((form) =>
        run(
          objection.noticeId,
          `objections/${objection.id}/decision`,
          { decision: form.decision, note: form.note.trim() },
          {
            success: "Decision recorded and emailed to the payer",
            onDone: onClose,
          },
        ),
      )}
      description={
        <>
          <p className="font-medium text-slate-800">Grounds</p>
          <p className="max-h-40 overflow-y-auto whitespace-pre-line rounded border bg-slate-50 p-2">
            {objection.grounds}
          </p>
          <p>The payer is emailed the decision and your reasons.</p>
        </>
      }
    >
      <Controller
        control={control}
        name="decision"
        render={({ field, fieldState }) => (
          <fieldset className="space-y-2">
            <legend className="input-label">Decision</legend>
            {CHOICES.map((choice) => (
              <label
                key={choice.value}
                className={cn(
                  "flex cursor-pointer items-start gap-3 rounded-md border p-3 text-sm",
                  field.value === choice.value &&
                    "border-green-600 bg-green-50",
                )}
              >
                <input
                  type="radio"
                  name="decision"
                  value={choice.value}
                  checked={field.value === choice.value}
                  onChange={() => field.onChange(choice.value)}
                  className="mt-1 accent-green-700"
                />
                <span>
                  <span className="font-semibold">{choice.label}:</span>{" "}
                  {choice.help}
                </span>
              </label>
            ))}
            {fieldState.error && (
              <p className="text-sm text-red-500">{fieldState.error.message}</p>
            )}
          </fieldset>
        )}
      />
      <TextArea
        name="note"
        control={control}
        rows={5}
        label="Reasons"
        asterik
      />
    </FormDialog>
  );
}
