import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import type { DemandNotice } from "@/api/demand-notices/types";
import { TextArea } from "@/components/ui/forms";
import { noticeLabel } from "@/lib/demand-notices";
import { RevisionSchema } from "@/validations/demand-notice-schema";
import useNoticeStep from "../use-notice-step";
import FormDialog from "./form-dialog";

/** Starts a revision: a new draft with the same liabilities, opened in the editor. */
export default function ReviseDialog({
  notice,
  onClose,
}: {
  notice: DemandNotice;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const { run, isPending, error } = useNoticeStep();
  const { control, handleSubmit } = useForm<{ reason: string }>({
    resolver: zodResolver(RevisionSchema),
    defaultValues: { reason: "" },
  });
  return (
    <FormDialog
      title={`Revise ${noticeLabel(notice)}`}
      confirmLabel="Create revision"
      isPending={isPending}
      error={error}
      onClose={onClose}
      onSubmit={handleSubmit(({ reason }) =>
        run(
          notice.id,
          "revisions",
          { reason: reason.trim() },
          {
            success: "Revision created as a draft",
            onDone: (revision) => {
              onClose();
              navigate(`/demand-notices/${revision.id}/edit`);
            },
          },
        ),
      )}
      description={
        <>
          <p>
            The revision starts as a draft with the current liabilities, for you
            to correct and submit for approval.
          </p>
          <p>
            The current notice stays in force until the revision is approved and
            issued. What the payer has paid carries over, and the revision
            cannot total less than that.
          </p>
        </>
      }
    >
      <TextArea
        name="reason"
        control={control}
        rows={3}
        label="Reason for the revision"
        asterik
      />
    </FormDialog>
  );
}
