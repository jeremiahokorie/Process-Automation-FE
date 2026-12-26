import { useEffect } from "react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { TextArea, TextField } from "@/components/ui/forms";
import { Button } from "@/components/ui/button";
import FloatingSelectField from "@/components/ui/forms/floating-select-field";
import { ApprovalStatus } from "@/lib/constants";
import { getErrorMessage } from "@/lib/api-error";
import useMutateInspection from "@/api/inspection/use-mutate-inspection";
import { Inspection, InspectionStatusPayload } from "@/api/inspection/types";
import QueryKeys from "@/api/query-keys";
import PaymentStatusBadge from "@/components/payment/payment-status-badge";
import DescriptionText from "@/components/declaration/description-text";
import {
  OverriddenBadge,
  OverrideDetails,
} from "@/components/approval/override-info";
import useAccess from "@/hooks/use-access";
import { getReviewOptions } from "./review-options";
import {
  InspectionInputs,
  InspectionSchema,
} from "@/validations/inspection-schema";

interface IProps {
  open: boolean;
  handleClose: () => void;
  selectedInspection: Inspection | null;
}

const getOfficerName = () =>
  [localStorage.getItem("firstName"), localStorage.getItem("lastName")]
    .filter(Boolean)
    .join(" ");

export default function InspectionModal({
  open,
  handleClose,
  selectedInspection,
}: IProps) {
  const queryClient = useQueryClient();
  const { can, isSuperAdmin } = useAccess();
  const canReview = can("INSP_W", "INSP_A");
  const { control, handleSubmit, reset, trigger, getValues } =
    useForm<InspectionInputs>({
      resolver: zodResolver(InspectionSchema),
      mode: "onChange",
    });

  const { mutateAsync: mutateInpectionStatus, isPending } =
    useMutateInspection();

  useEffect(() => {
    if (open) {
      reset({ notes: "", updatedBy: getOfficerName(), newStatus: "" as any });
    }
  }, [open, selectedInspection?.id, reset]);

  const isUnpaid = selectedInspection?.paymentStatus === "UNPAID";
  const canApprove =
    isSuperAdmin &&
    (selectedInspection?.status === ApprovalStatus.reviewed ||
      selectedInspection?.status === ApprovalStatus.verified);

  const updateStatus = async (requestPayload: InspectionStatusPayload) => {
    try {
      const res = await mutateInpectionStatus({
        requestPayload,
        id: selectedInspection?.id,
      });
      toast.success("Successful", { description: res?.data?.message });
      handleClose();
    } catch (error: any) {
      toast.error(getErrorMessage(error));
    } finally {
      // Also after an error: the API may know the status or payment has changed.
      queryClient.invalidateQueries({ queryKey: [QueryKeys.GET_INSPECTION] });
    }
  };

  const approve = async () => {
    if (!(await trigger(["updatedBy", "notes"]))) return;
    const { updatedBy, notes } = getValues();
    updateStatus({ newStatus: "APPROVED", updatedBy, notes });
  };

  const details = [
    { label: "Applicant", value: selectedInspection?.applicantName },
    { label: "Application", value: selectedInspection?.applicationType },
    { label: "Service", value: selectedInspection?.sourceService },
    {
      label: "Tracking reference",
      value: selectedInspection?.trackingReference,
    },
    {
      label: "Status",
      value: selectedInspection?.status?.replace(/_/g, " "),
    },
  ];

  return (
    <div>
      <AlertDialog open={open} onOpenChange={handleClose}>
        <AlertDialogContent className="border-border text-foreground">
          <AlertDialogHeader className="flex">
            <AlertDialogTitle>Review Request</AlertDialogTitle>
          </AlertDialogHeader>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            {details.map(({ label, value }) => (
              <div key={label}>
                <dt className="text-gray-500">{label}</dt>
                <dd className="font-medium">{value || "N/A"}</dd>
              </div>
            ))}
            {selectedInspection?.paymentStatus && (
              <div>
                <dt className="text-gray-500">Payment</dt>
                <dd>
                  <PaymentStatusBadge
                    status={selectedInspection.paymentStatus}
                  />
                </dd>
              </div>
            )}
          </dl>
          <div className="text-sm">
            <p className="text-gray-500">Applicant's description</p>
            <div className="mt-1 max-h-40 overflow-y-auto rounded-md border border-gray-200 bg-gray-50 p-3">
              <DescriptionText value={selectedInspection?.description} />
            </div>
          </div>
          {selectedInspection && (
            <>
              <OverriddenBadge inspection={selectedInspection} />
              <OverrideDetails inspection={selectedInspection} />
            </>
          )}
          {isUnpaid && (
            <p className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700">
              <strong>Awaiting payment.</strong> This application can be
              reviewed once the applicant has paid.
            </p>
          )}
          <form onSubmit={handleSubmit(updateStatus)}>
            {canReview && (
              <fieldset disabled={isUnpaid || isPending}>
                <div className="col-span-2 py-2">
                  <TextField
                    label="Name"
                    name="updatedBy"
                    control={control}
                    iconPosition="left"
                    placeholder="Enter your name"
                    className="text-black"
                  />
                </div>
                <div className="mt-1">
                  <span>Select Status</span>
                  <FloatingSelectField
                    label="Status"
                    control={control}
                    options={getReviewOptions(
                      selectedInspection?.sourceService,
                      (permission) => can(permission),
                    )}
                    name="newStatus"
                  />
                </div>
                <div className="mb-4">
                  <TextArea
                    label="Notes"
                    name="notes"
                    control={control}
                    placeholder="Input comment"
                    rows={2}
                  />
                </div>
              </fieldset>
            )}
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isPending} onClick={handleClose}>
                {canReview ? "Cancel" : "Close"}
              </AlertDialogCancel>
              {canReview && (
                <Button
                  variant="outline"
                  type="submit"
                  label="Update Status"
                  isLoading={isPending}
                  disabled={isUnpaid || isPending}
                />
              )}
              {canApprove && (
                <Button
                  className="bg-green-600 text-white hover:bg-green-700"
                  type="button"
                  label="Approve"
                  onClick={approve}
                  disabled={isUnpaid || isPending}
                />
              )}
            </AlertDialogFooter>
          </form>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
