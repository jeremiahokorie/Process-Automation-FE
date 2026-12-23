import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import type { DemandNotice } from "@/api/demand-notices/types";
import { TextArea, TextField } from "@/components/ui/forms";
import { noticeLabel, todayISO } from "@/lib/demand-notices";
import { ObjectionRecordSchema } from "@/validations/demand-notice-schema";
import { formatDay } from "../components/format";
import useNoticeStep from "../use-notice-step";
import FormDialog from "./form-dialog";

/** Records an objection the payer sent in writing. */
export default function RecordObjectionDialog({
  notice,
  onClose,
}: {
  notice: DemandNotice;
  onClose: () => void;
}) {
  const { run, isPending, error } = useNoticeStep();
  const { control, handleSubmit } = useForm<{
    grounds: string;
    receivedOn: string;
  }>({
    resolver: zodResolver(ObjectionRecordSchema),
    defaultValues: { grounds: "", receivedOn: todayISO() },
  });
  return (
    <FormDialog
      title={`Record a written objection to ${noticeLabel(notice)}`}
      confirmLabel="Record objection"
      isPending={isPending}
      error={error}
      onClose={onClose}
      onSubmit={handleSubmit((form) =>
        run(
          notice.id,
          "objections",
          { grounds: form.grounds.trim(), receivedOn: form.receivedOn },
          { success: "Objection recorded", onDone: onClose },
        ),
      )}
      description={
        <p>
          While the objection waits for a super admin's decision, no enforcement
          step can be taken.
          {notice.objectionDeadline &&
            ` Objections received after ${formatDay(notice.objectionDeadline)} are refused.`}
        </p>
      }
    >
      <div>
        <TextField
          id="receivedOn"
          name="receivedOn"
          control={control}
          type="date"
          max={todayISO()}
          label="Day the letter reached the office"
        />
      </div>
      <TextArea
        name="grounds"
        control={control}
        rows={6}
        label="Grounds of the objection"
        asterik
      />
    </FormDialog>
  );
}
