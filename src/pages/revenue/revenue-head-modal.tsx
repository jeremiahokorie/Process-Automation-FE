import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/forms";
import FloatingSelectField from "@/components/ui/forms/floating-select-field";
import { RevenueHeadSchema, RevenueHeadInputs } from "@/validations/revenue-schema";
import useMutateRevenueHead from "@/api/revenue/use-mutate-revenue-head";
import { RevenueHeadResponse } from "@/api/revenue/types";
import useGetFees from "@/api/payment/use-get-fees";
import { ServiceFee } from "@/api/payment/types";
import { getErrorMessage } from "@/lib/api-error";
import { toast } from "sonner";

interface RevenueHeadModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
  /** Set to edit this revenue head instead of creating one. */
  revenueHead?: RevenueHeadResponse;
  /** Fills in a new revenue head for this application type. */
  fee?: ServiceFee;
}

const RevenueHeadModal = ({ open, onOpenChange, onSuccess, revenueHead, fee }: RevenueHeadModalProps) => {
  const isEdit = !!revenueHead;
  const { control, handleSubmit, reset } = useForm<RevenueHeadInputs>({
    resolver: zodResolver(RevenueHeadSchema),
    defaultValues: {
      name: "",
      revenueHeadCode: "",
      amount: 0,
    },
  });

  const { data: fees, isError } = useGetFees();
  const { mutateAsync: mutateRevenueHead, isPending } = useMutateRevenueHead();

  const codeOptions = useMemo(() => {
    const options = (fees ?? []).map(({ serviceType, name, amount }) => ({
      value: serviceType as string,
      label: (
        <span>
          {name} <span className="text-gray-500">({serviceType})</span>
          {amount === null && (
            <span className="ml-2 font-semibold text-amber-700">No fee set</span>
          )}
        </span>
      ),
    }));
    // Keep a code that is not an application type, so that editing does not drop it.
    const currentCode = revenueHead?.revenueHeadCode;
    if (currentCode && !options.some(({ value }) => value === currentCode)) {
      options.unshift({ value: currentCode, label: <span>{currentCode}</span> });
    }
    return options;
  }, [fees, revenueHead]);

  useEffect(() => {
    if (open) {
      reset({
        name: revenueHead?.name ?? fee?.name ?? "",
        revenueHeadCode: revenueHead?.revenueHeadCode ?? fee?.serviceType ?? "",
        amount: revenueHead?.amount ?? 0,
      });
    }
  }, [open, revenueHead, fee, reset]);

  const onSubmit = async (values: RevenueHeadInputs) => {
    try {
      await mutateRevenueHead({ requestPayload: values, id: revenueHead?.id });
      toast.success(`Fee ${isEdit ? "updated" : "created"} successfully`);
      onSuccess();
      onOpenChange(false);
    } catch (error: any) {
      toast.error(getErrorMessage(error, "Failed to save the fee"));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Fee" : "Create New Fee"}</DialogTitle>
          <DialogDescription>
            Applicants are charged this amount for the selected application type.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <TextField
            label="Name"
            name="name"
            control={control}
            placeholder="e.g. Business Registration Fee"
            className="text-black"
          />
          <FloatingSelectField
            label="Application Type"
            name="revenueHeadCode"
            control={control}
            options={codeOptions}
          />
          {isError && (
            <p className="text-sm text-red-500">
              We could not load the application types. Close this window and try again.
            </p>
          )}
          <TextField
            label="Amount (₦)"
            name="amount"
            control={control}
            type="number"
            step="0.01"
            placeholder="0.00"
            className="text-black"
          />
          <DialogFooter>
            <Button variant="outline" type="button" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              label={isEdit ? "Save Changes" : "Create Fee"}
              isLoading={isPending}
              disabled={isPending}
            />
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default RevenueHeadModal;
