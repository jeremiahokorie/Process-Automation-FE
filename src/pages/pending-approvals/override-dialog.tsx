import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, XCircle } from "lucide-react";
import { useEffect } from "react";
import { useController, useForm } from "react-hook-form";
import type { Inspection } from "@/api/inspection/types";
import useOverrideInspection from "@/api/inspection/use-override-inspection";
import DescriptionText from "@/components/declaration/description-text";
import PaymentStatusBadge from "@/components/payment/payment-status-badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import StatusText from "@/components/ui/table/status-text";
import { getErrorMessage } from "@/lib/api-error";
import { cn } from "@/lib/utils";
import {
  OVERRIDE_REASON_MAX,
  overrideFailure,
  OverrideInputs,
  OverrideSchema,
} from "@/validations/override-schema";

interface Props {
  inspection: Inspection | null;
  onClose: () => void;
  /** 200: the updated application. */
  onDecided: (updated: Inspection) => void;
  /** 409: someone else decided it meanwhile. */
  onConflict: (message: string) => void;
  /** 403: no longer a global admin. */
  onForbidden: (message: string) => void;
}

const DECISIONS = [
  {
    value: "APPROVED" as const,
    label: "Approve",
    icon: CheckCircle2,
    active: "border-green-600 bg-green-50 text-green-800 ring-2 ring-green-600",
  },
  {
    value: "REJECTED" as const,
    label: "Reject",
    icon: XCircle,
    active: "border-red-600 bg-red-50 text-red-800 ring-2 ring-red-600",
  },
];

/** A global admin approves or rejects an application in one step. */
export default function OverrideDialog({
  inspection,
  onClose,
  onDecided,
  onConflict,
  onForbidden,
}: Props) {
  const {
    mutate,
    isPending,
    error,
    reset: resetRequest,
  } = useOverrideInspection();
  const { control, handleSubmit, reset, watch } = useForm<OverrideInputs>({
    resolver: zodResolver(OverrideSchema),
    // Nothing chosen by default.
    defaultValues: { decision: undefined, reason: "" },
  });
  const decisionField = useController({ control, name: "decision" });
  const reasonField = useController({ control, name: "reason" });
  const decision = watch("decision");
  const reason = watch("reason") ?? "";

  // A new application starts with an empty form.
  useEffect(() => {
    reset({ decision: undefined, reason: "" });
    resetRequest();
  }, [inspection?.id, reset, resetRequest]);

  const submit = handleSubmit((values) => {
    if (!inspection) return;
    mutate(
      { id: inspection.id, payload: values },
      {
        onSuccess: (updated) => onDecided(updated),
        onError: (err: any) => {
          const message = getErrorMessage(err);
          const failure = overrideFailure(err?.response?.status);
          if (failure === "reload") onConflict(message);
          if (failure === "leave") onForbidden(message);
          // Otherwise the dialog stays open with what was typed.
        },
      },
    );
  });

  const status = (error as any)?.response?.status;
  const showError = error && overrideFailure(status) === "keep";

  return (
    <Dialog
      open={!!inspection}
      onOpenChange={(open) => !open && !isPending && onClose()}
    >
      <DialogContent className="max-w-xl" showCloseButton>
        <DialogHeader>
          <DialogTitle>Override</DialogTitle>
          <DialogDescription>
            Approve or reject this application now, as a global admin.
          </DialogDescription>
        </DialogHeader>

        {inspection && (
          <form onSubmit={submit} className="space-y-4 text-sm" noValidate>
            <dl className="grid grid-cols-2 gap-3">
              <div>
                <dt className="text-gray-500">Reference</dt>
                <dd className="font-mono">
                  {inspection.trackingReference || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-gray-500">Applicant</dt>
                <dd className="font-medium">{inspection.applicantName}</dd>
              </div>
              <div>
                <dt className="text-gray-500">Service</dt>
                <dd>
                  {inspection.sourceService}
                  <span className="block text-xs text-gray-500">
                    {inspection.applicationType}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-gray-500">Current status</dt>
                <dd className="flex flex-wrap items-center gap-2 font-semibold">
                  <StatusText status={inspection.status} />
                  <PaymentStatusBadge status={inspection.paymentStatus} />
                </dd>
              </div>
            </dl>
            <div>
              <p className="text-gray-500">Description</p>
              <div className="mt-1 max-h-32 overflow-y-auto rounded-md border bg-gray-50 p-3">
                <DescriptionText value={inspection.description} />
              </div>
            </div>

            <fieldset>
              <legend className="mb-2 font-medium text-gray-700">
                Decision
              </legend>
              <div className="grid grid-cols-2 gap-3">
                {DECISIONS.map(({ value, label, icon: Icon, active }) => (
                  <label
                    key={value}
                    className={cn(
                      "flex cursor-pointer items-center justify-center gap-2 rounded-lg border p-3 font-semibold text-slate-700 hover:bg-slate-50",
                      decision === value && active,
                    )}
                  >
                    <input
                      type="radio"
                      name={decisionField.field.name}
                      value={value}
                      checked={decision === value}
                      onChange={() => decisionField.field.onChange(value)}
                      onBlur={decisionField.field.onBlur}
                      className="sr-only"
                    />
                    <Icon size={18} />
                    {label}
                  </label>
                ))}
              </div>
              {decisionField.fieldState.error && (
                <p className="mt-1 text-red-500">
                  {decisionField.fieldState.error.message}
                </p>
              )}
            </fieldset>

            <div>
              <label
                htmlFor="override-reason"
                className="mb-1 block font-medium text-gray-700"
              >
                Reason
              </label>
              <textarea
                id="override-reason"
                ref={reasonField.field.ref}
                name={reasonField.field.name}
                value={reason}
                onChange={reasonField.field.onChange}
                onBlur={reasonField.field.onBlur}
                rows={3}
                maxLength={OVERRIDE_REASON_MAX + 50}
                aria-invalid={!!reasonField.fieldState.error}
                className="pl-3 text-sm"
              />
              <div className="mt-1 flex justify-between gap-3">
                <p className="text-red-500">
                  {reasonField.fieldState.error?.message}
                </p>
                <span
                  className={cn(
                    "shrink-0 text-xs",
                    reason.trim().length > OVERRIDE_REASON_MAX
                      ? "text-red-600"
                      : "text-gray-500",
                  )}
                >
                  {reason.trim().length} / {OVERRIDE_REASON_MAX}
                </span>
              </div>
            </div>

            <p className="rounded-md border border-amber-200 bg-amber-50 p-3 text-amber-900">
              This decides the application now, without the usual officer
              review.{" "}
              {decision === "REJECTED"
                ? "The applicant is told it was rejected."
                : "Approving issues the permit and emails the applicant."}
            </p>

            {showError && (
              <p role="alert" className="text-red-600">
                {getErrorMessage(error)}
              </p>
            )}

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                label="Cancel"
                disabled={isPending}
                onClick={onClose}
              />
              <Button
                type="submit"
                label={
                  decision === "REJECTED"
                    ? "Reject now"
                    : decision === "APPROVED"
                      ? "Approve now"
                      : "Choose a decision"
                }
                isLoading={isPending}
                disabled={isPending}
                className={cn(
                  "text-white",
                  decision === "REJECTED"
                    ? "bg-red-700 hover:bg-red-700"
                    : "bg-green-700 hover:bg-green-700",
                )}
              />
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
