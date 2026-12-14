import React from "react";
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
import { RevenueHeadSchema, RevenueHeadInputs } from "@/validations/revenue-schema";
import useMutateRevenueHead from "@/api/revenue/use-mutate-revenue-head";
import { toast } from "sonner";

interface RevenueHeadModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

const RevenueHeadModal = ({ open, onOpenChange, onSuccess }: RevenueHeadModalProps) => {
  const { control, handleSubmit, reset } = useForm<RevenueHeadInputs>({
    resolver: zodResolver(RevenueHeadSchema),
    defaultValues: {
      name: "",
      revenueHeadCode: "",
      amount: 0,
    },
  });

  const { mutateAsync: createRevenueHead, isPending } = useMutateRevenueHead();

  const onSubmit = async (values: RevenueHeadInputs) => {
    try {
      await createRevenueHead(values);
      toast.success("Revenue Head created successfully");
      onSuccess();
      reset();
      onOpenChange(false);
    } catch (error: any) {
      const message = error.response?.data?.message || "Failed to create revenue head";
      toast.error(message);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create New Revenue Head</DialogTitle>
          <DialogDescription>
            Define a new revenue source and its associated cost.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <TextField
            label="Revenue Head Name"
            name="name"
            control={control}
            placeholder="e.g. Land Registration Fee"
            className="text-black"
          />
          <TextField
            label="Revenue Head Code"
            name="revenueHeadCode"
            control={control}
            placeholder="e.g. RH-001"
            className="text-black"
          />
         <TextField
              label="Amount"
              name="amount"
              control={control}
              type="number"
              placeholder="0.00"
              className="text-black"
          />
            <DialogFooter>
            <Button variant="outline" type="button" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isPending}>
              Create Revenue Head
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default RevenueHeadModal;
