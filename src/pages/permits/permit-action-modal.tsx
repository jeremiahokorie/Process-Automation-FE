import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { toast } from "sonner";
import QueryKeys from "@/api/query-keys";
import { PermitAction, PermitRecord } from "@/api/permits/types";
import useGetPermitHistory from "@/api/permits/use-get-permit-history";
import usePermitAction from "@/api/permits/use-permit-action";
import { Button } from "@/components/ui/button";
import { TextArea } from "@/components/ui/forms";
import Modal from "@/components/ui/modal";
import useGlobalProvider from "@/hooks/use-global-provider";
import { getErrorMessage } from "@/lib/api-error";
import { EntityType } from "@/types/enum";
import {
  PermitActionInputs,
  PermitActionSchema,
} from "@/validations/permit-action-schema";
import { ACTION_COPY, HISTORY_LABELS } from "./permit-rules";

export interface PermitActionData {
  permit: PermitRecord;
  action: PermitAction;
}

const formatDate = (value: string) =>
  format(new Date(value), "d MMM yyyy, h:mm a");

/** Asks for the reason, then flags, suspends, reinstates or revokes a permit. */
export default function PermitActionModal() {
  const { isModalOpen, onModalClose, entity, formData } = useGlobalProvider();
  const open = isModalOpen && entity === EntityType.PERMIT_ACTION;
  const { permit, action } = (formData ?? {}) as Partial<PermitActionData>;
  if (!open || !permit || !action) return null;
  return (
    // A new form for each permit and action, so nothing typed carries over.
    <ActionForm
      key={`${action}-${permit.trackingReference}`}
      permit={permit}
      action={action}
      onClose={onModalClose}
    />
  );
}

function ActionForm({
  permit,
  action,
  onClose,
}: PermitActionData & { onClose: () => void }) {
  const queryClient = useQueryClient();
  const copy = ACTION_COPY[action];
  const { mutate, isPending } = usePermitAction();
  const { data: details, isLoading: historyLoading } = useGetPermitHistory(
    permit.trackingReference,
  );
  const [error, setError] = useState("");
  const [understood, setUnderstood] = useState(false);

  const { control, handleSubmit } = useForm<PermitActionInputs>({
    resolver: zodResolver(PermitActionSchema),
    defaultValues: { reason: "" },
  });

  const reload = () => {
    queryClient.invalidateQueries({ queryKey: [QueryKeys.GET_PERMITS] });
    queryClient.invalidateQueries({ queryKey: [QueryKeys.GET_PERMIT_HISTORY] });
    queryClient.invalidateQueries({ queryKey: ["tracking"] });
  };

  const submit: SubmitHandler<PermitActionInputs> = ({ reason }) => {
    setError("");
    mutate(
      { trackingReference: permit.trackingReference, action, reason },
      {
        onSuccess: () => {
          toast.success(`${permit.holderName}: ${copy.done}`);
          reload();
          onClose();
        },
        onError: (err: any) => {
          setError(getErrorMessage(err, "Could not update this permit."));
          // 409: someone else changed it first, so show its current state.
          if (err?.response?.status === 409) reload();
        },
      },
    );
  };

  const history = details?.history ?? [];

  return (
    <Modal title={copy.title} open handleClose={onClose} size="xl">
      <form onSubmit={handleSubmit(submit)}>
        <section className="space-y-4 p-4">
          <p className="text-sm text-gray-600">{copy.description}</p>
          <dl className="grid grid-cols-2 gap-3 rounded-md border p-3 text-sm">
            <div>
              <dt className="text-gray-500">Holder</dt>
              <dd className="font-medium">{permit.holderName}</dd>
            </div>
            <div>
              <dt className="text-gray-500">Permit</dt>
              <dd className="font-medium">{permit.serviceName}</dd>
            </div>
            <div>
              <dt className="text-gray-500">Reference</dt>
              <dd className="font-mono">{permit.trackingReference}</dd>
            </div>
            <div>
              <dt className="text-gray-500">Issued</dt>
              <dd>{formatDate(permit.issuedAt)}</dd>
            </div>
          </dl>

          <div>
            <p className="mb-1 text-sm font-medium">History</p>
            {historyLoading ? (
              <p className="text-sm text-gray-500">Loading history…</p>
            ) : history.length === 0 ? (
              <p className="text-sm text-gray-500">No history recorded.</p>
            ) : (
              <ol className="max-h-40 space-y-2 overflow-y-auto text-sm">
                {history.map((entry, index) => (
                  <li
                    key={index}
                    className="rounded border-l-4 border-gray-300 bg-gray-50 px-3 py-2"
                  >
                    <span className="font-medium">
                      {HISTORY_LABELS[entry.action] ?? entry.action}
                    </span>{" "}
                    <span className="text-gray-500">
                      by {entry.by}, {formatDate(entry.at)}
                    </span>
                    {entry.reason && (
                      <p className="break-words">{entry.reason}</p>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </div>

          <div>
            <TextArea label="Reason" name="reason" control={control} rows={3} />
          </div>
          {copy.isFinal && (
            <label className="flex items-start gap-2 text-sm text-red-700">
              <input
                type="checkbox"
                checked={understood}
                onChange={(e) => setUnderstood(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-red-700"
              />
              I understand that revoking cannot be undone.
            </label>
          )}
          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}
        </section>
        <div className="flex items-center justify-between gap-10 p-4">
          <Button
            label="Close"
            variant="outline"
            size="lg"
            disabled={isPending}
            className="px-8"
            onClick={onClose}
            type="button"
          />
          <Button
            label={copy.confirm}
            className={
              action === "REVOKE" || action === "SUSPEND"
                ? "bg-red-600 px-8 text-white hover:bg-red-700"
                : "bg-green-700 px-8 text-white hover:bg-green-800"
            }
            type="submit"
            isLoading={isPending}
            disabled={isPending || (copy.isFinal && !understood)}
          />
        </div>
      </form>
    </Modal>
  );
}
