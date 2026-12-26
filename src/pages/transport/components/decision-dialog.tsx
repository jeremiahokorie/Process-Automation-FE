import { useEffect, useId, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import QueryKeys from "@/api/query-keys";
import type {
  VehicleLicence,
  VehicleLicenceDecision,
} from "@/api/transport/types";
import useDecideVehicleLicence from "@/api/transport/use-decide-vehicle-licence";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getErrorMessage } from "@/lib/api-error";

const COPY: Record<
  VehicleLicenceDecision,
  {
    title: string;
    description: string;
    button: string;
    done: string;
    commentRequired: boolean;
    variant: "primary" | "destructive";
    className?: string;
  }
> = {
  review: {
    title: "Mark as reviewed",
    description:
      "Confirm that the documents and details have been checked. A super admin then gives final approval.",
    button: "Mark as reviewed",
    done: "Marked as reviewed",
    commentRequired: false,
    variant: "primary",
  },
  reject: {
    title: "Reject this application",
    description:
      "The applicant sees your reason and may apply again for the same vehicle.",
    button: "Reject",
    done: "Application rejected",
    commentRequired: true,
    variant: "destructive",
  },
  approve: {
    title: "Give final approval",
    description:
      "The licence is issued to the owner and appears in the permit registry.",
    button: "Approve",
    done: "Licence approved",
    commentRequired: false,
    variant: "primary",
    className: "bg-green-600 text-white hover:bg-green-700",
  },
};

const REJECT_REASON = "Give the reason for rejecting";

interface Props {
  licence: VehicleLicence;
  decision: VehicleLicenceDecision | null;
  onClose: () => void;
}

/** Asks for a comment, then reviews, rejects or approves the licence. */
export default function DecisionDialog({ licence, decision, onClose }: Props) {
  const id = useId();
  const queryClient = useQueryClient();
  const { mutate, isPending } = useDecideVehicleLicence();
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setComment("");
    setError("");
  }, [decision]);

  if (!decision) return null;
  const copy = COPY[decision];

  const reload = () => {
    [
      QueryKeys.GET_VEHICLE_LICENCE,
      QueryKeys.GET_VEHICLE_LICENCES,
      QueryKeys.GET_VEHICLE_LICENCE_SUMMARY,
      QueryKeys.GET_PENDING_APPROVAL,
      QueryKeys.GET_PENDING_APPROVAL_SUMMARY,
      QueryKeys.GET_INSPECTION,
    ].forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }));
  };

  const submit = () => {
    const text = comment.trim();
    if (copy.commentRequired && !text) {
      setError(REJECT_REASON);
      return;
    }
    mutate(
      { id: licence.id, decision, comment: text },
      {
        onSuccess: (body) => {
          toast.success(body?.message || copy.done);
          reload();
          onClose();
        },
        onError: (err: any) => {
          const message = getErrorMessage(err);
          // 402 unpaid, 403 not allowed, 409 not reviewed yet: the licence may
          // have changed meanwhile, so show it as it is now.
          toast.error(message);
          if (err?.response?.status === 400) {
            setError(message);
            return;
          }
          reload();
          onClose();
        },
      },
    );
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !isPending && onClose()}>
      <DialogContent className="max-w-lg" showCloseButton>
        <DialogHeader>
          <DialogTitle>{copy.title}</DialogTitle>
          <DialogDescription>{copy.description}</DialogDescription>
        </DialogHeader>
        <dl className="grid grid-cols-2 gap-3 rounded-md border p-3 text-sm">
          <div>
            <dt className="text-slate-500">Plate number</dt>
            <dd className="font-mono font-semibold">{licence.plateNumber}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Owner</dt>
            <dd className="font-medium">{licence.ownerName}</dd>
          </div>
        </dl>
        <div className="space-y-1">
          <label htmlFor={id} className="text-sm font-medium">
            {copy.commentRequired ? "Reason" : "Comment (optional)"}
          </label>
          <textarea
            id={id}
            rows={4}
            maxLength={2000}
            value={comment}
            onChange={(event) => {
              setComment(event.target.value);
              setError("");
            }}
            aria-invalid={!!error}
            className="w-full rounded-md border border-gray-300 p-2 text-sm focus:border-green-500 focus:outline-none"
          />
          {error && (
            <p role="alert" className="text-sm text-red-500">
              {error}
            </p>
          )}
        </div>
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            label="Cancel"
            onClick={onClose}
            disabled={isPending}
          />
          <Button
            type="button"
            variant={copy.variant}
            className={copy.className}
            label={copy.button}
            onClick={submit}
            isLoading={isPending}
            disabled={isPending}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
