import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import FloatingSelectField from "@/components/ui/forms/floating-select-field";
import useMutateMapMda from "@/api/revenue/use-mutate-map-mda";
import useGetLocalGovernments from "@/api/lga/use-get-local-governments"; // Assuming MDA list might come from a similar API or MDA API
import useGetRevenueHeads from "@/api/revenue/use-get-revenue-heads";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

// Note: I need to find the MDA list API. Let's use the MDA API if available.
import useGetMDAs from "@/api/mda/use-get-mda"; // I'll check if this exists

interface MapMdaModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedRevenueHeadId?: number;
  onSuccess: () => void;
}

const MapMdaModal = ({ open, onOpenChange, selectedRevenueHeadId, onSuccess }: MapMdaModalProps) => {
  const queryClient = useQueryClient();
  const { control, handleSubmit, setValue } = useForm({
    defaultValues: {
      mdaId: "",
      revenueHeadId: selectedRevenueHeadId || "",
    },
  });

  const { data: mdas = [] } = useGetMDAs();
  const { data: revenueHeads = [] } = useGetRevenueHeads();
  const { mutateAsync: mapMda, isPending } = useMutateMapMda();

  useEffect(() => {
    if (selectedRevenueHeadId) {
      setValue("revenueHeadId", selectedRevenueHeadId);
    }
  }, [selectedRevenueHeadId, setValue]);

  const onSubmit = async (values: any) => {
    try {
      await mapMda({
        mdaId: Number(values.mdaId),
        revenueHeadId: Number(values.revenueHeadId),
      });
      toast.success("MDA mapped to Revenue Head successfully");
      onSuccess();
      onOpenChange(false);
    } catch (error: any) {
      const message = error.response?.data?.message || "Failed to map MDA";
      toast.error(message);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Map Revenue Head to MDA</DialogTitle>
          <DialogDescription>
            Link a specific revenue source to a Ministry, Department, or Agency.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FloatingSelectField
            label="Select MDA"
            name="mdaId"
            control={control}
            options={mdas}
            optionLabel="name"
            optionValue="id"
          />
          <FloatingSelectField
            label="Select Revenue Head"
            name="revenueHeadId"
            control={control}
            options={revenueHeads}
            optionLabel="name"
            optionValue="id"
          />
          <DialogFooter>
            <Button variant="outline" type="button" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isPending}>
              Save Mapping
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default MapMdaModal;
