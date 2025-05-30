import { z } from "zod";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  // AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { TextArea, TextField } from "@/components/ui/forms";
import { Button } from "@/components/ui/button";
import FloatingSelectField from "@/components/ui/forms/floating-select-field";
import { RequestStatus } from "@/lib/constants";
import useMutateInspection from "@/api/inspection/use-mutate-inspection";
import QueryKeys from "@/api/query-keys";

interface IProps {
  open: boolean;
  // isPending?: boolean;
  handleClose: () => void;
  selectedInspection: any;
}

export const ApprovalSchema = z.object({
  notes: z.string().min(2, { message: "Comment is required" }),
  updatedBy: z.string().min(2, { message: "Name is required" }),
  newStatus: z.string().min(2, { message: "New Status is required" }),
});

export type ApprovalInputs = z.infer<typeof ApprovalSchema>;

export default function InspectionModal({
  open,
  handleClose,
  selectedInspection,
}: IProps) {
  const queryClient = useQueryClient();
  const { control, handleSubmit, reset } = useForm<ApprovalInputs>({
    resolver: zodResolver(ApprovalSchema),
    defaultValues: {
      notes: "",
      updatedBy: "",
      newStatus: "",
    },
  });

  const { mutateAsync: mutateInpectionStatus, isPending } =
    useMutateInspection();

  const processForm = async (data: any) => {
    console.log({ data });
    const requestPayload = {
      ...data,
    };

    try {
      console.log({ requestPayload });

      const res = await mutateInpectionStatus({
        requestPayload,
        id: selectedInspection?.id,
      });
      toast.success("Successful", { description: res?.data?.message });
      queryClient.invalidateQueries({ queryKey: [QueryKeys.GET_INSPECTION] });
      handleClose();
      reset();
    } catch (error: any) {
      const { message } = error.response.data;
      toast.error(message);
    }
  };

  return (
    <div>
      <AlertDialog open={open} onOpenChange={handleClose}>
        <AlertDialogContent className="border-border text-foreground">
          <AlertDialogHeader className="flex">
            <AlertDialogTitle>Toggle Request Status</AlertDialogTitle>
          </AlertDialogHeader>
          <form onSubmit={handleSubmit(processForm)}>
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
                defaultValue=""
                label="Status"
                // disabled
                control={control}
                options={RequestStatus}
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
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isPending} onClick={handleClose}>
                Cancel
              </AlertDialogCancel>
              <Button
                className={`text-white bg-green-600 hover:bg-green-700"} `}
                type="submit"
                label="Toggle Status"
                onClick={handleSubmit(processForm)}
                isLoading={isPending}
              />
            </AlertDialogFooter>
          </form>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
