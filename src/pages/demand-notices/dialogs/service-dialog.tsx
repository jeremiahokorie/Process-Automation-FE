import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { useState } from "react";
import { useForm } from "react-hook-form";
import type { DemandNotice } from "@/api/demand-notices/types";
import { Button } from "@/components/ui/button";
import { SelectField, TextField } from "@/components/ui/forms";
import Modal from "@/components/ui/modal";
import {
  currentUserName,
  proofRequired,
  SERVICE_METHODS,
} from "@/lib/demand-notices";
import {
  ServiceInputs,
  ServiceSchema,
} from "@/validations/demand-notice-schema";
import { formatDay } from "../components/format";
import useNoticeStep from "../use-notice-step";
import FormDialog from "./form-dialog";

/** Records how and when the notice reached the payer. Service starts the periods. */
export default function ServiceDialog({
  notice,
  onClose,
}: {
  notice: DemandNotice;
  onClose: () => void;
}) {
  const { run, isPending, error } = useNoticeStep();
  const [served, setServed] = useState<DemandNotice | null>(null);
  const { control, handleSubmit, watch } = useForm<ServiceInputs>({
    resolver: zodResolver(ServiceSchema),
    defaultValues: {
      method: "",
      servedAt: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
      servedTo: "",
      servedBy: currentUserName(),
      proof: "",
    },
  });
  const method = watch("method");
  const options = SERVICE_METHODS.filter(
    ({ value }) => value !== "EMAIL" || !!notice.payerEmail,
  );

  if (served) {
    return (
      <Modal title="Service recorded" open handleClose={onClose} size="lg">
        <div className="space-y-4 p-4 text-sm">
          <p>The payment and objection periods have started.</p>
          <dl className="grid grid-cols-2 gap-3 rounded-md border p-3">
            <div>
              <dt className="text-slate-500">Due date</dt>
              <dd className="font-semibold text-red-700">
                {formatDay(served.dueDate)}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Objection deadline</dt>
              <dd className="font-semibold text-red-700">
                {formatDay(served.objectionDeadline)}
              </dd>
            </div>
          </dl>
          <div className="flex justify-end">
            <Button label="Done" onClick={onClose} />
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <FormDialog
      title="Record service"
      confirmLabel="Record service"
      isPending={isPending}
      error={error}
      onClose={onClose}
      onSubmit={handleSubmit((form) =>
        run(
          notice.id,
          "service",
          {
            method: form.method,
            servedAt: `${form.servedAt}:00`,
            servedTo: form.servedTo,
            servedBy: form.servedBy || undefined,
            proof: form.proof || undefined,
          },
          { success: "Service recorded", onDone: setServed },
        ),
      )}
      description={
        <p>
          The payment and objection periods start on the date of service.
          {!notice.payerEmail &&
            " Email is not offered: the notice has no email address for the payer."}
        </p>
      }
    >
      <div>
        <SelectField
          name="method"
          control={control}
          label="How it was served"
          options={options}
          placeholder="Choose the method"
        />
      </div>
      <div>
        <TextField
          id="servedAt"
          name="servedAt"
          control={control}
          type="datetime-local"
          label="Date and time of service"
          max={format(new Date(), "yyyy-MM-dd'T'HH:mm")}
        />
      </div>
      <div>
        <TextField
          id="servedTo"
          name="servedTo"
          control={control}
          label="Received by, and in what capacity"
          placeholder="e.g. Chika Eze, manager"
        />
      </div>
      <div>
        <TextField
          id="servedBy"
          name="servedBy"
          control={control}
          label="Served by"
        />
      </div>
      <div>
        <TextField
          id="proof"
          name="proof"
          control={control}
          label={
            proofRequired(method)
              ? "Proof of service (required)"
              : "Proof of service (optional)"
          }
          placeholder="Tracking number, waybill, photo or acknowledgement reference"
        />
      </div>
    </FormDialog>
  );
}
