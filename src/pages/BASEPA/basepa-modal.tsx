import { z } from "zod";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  // AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import QueryKeys from "@/api/query-keys";
import { TextArea } from "@/components/ui/forms";
import { Button } from "@/components/ui/button";
import useRejectBasepa from "@/api/basepa/use-reject-basepa";
import useApproveBasepa from "@/api/basepa/use-approve-basepa";

interface IProps {
  open: boolean;
  // isPending?: boolean;
  handleClose: () => void;
  reject: boolean;
  message: string;
  selectedBasepa: any;
}

export const ApprovalSchema = z.object({
  comment: z.string().min(2, { message: "Commnet is required" }),
});

export type ApprovalInputs = z.infer<typeof ApprovalSchema>;

export default function BasepaModal({
  open,
  reject,
  handleClose,
  //   handleSubmit,
  // isPending,
  message,
  selectedBasepa,
}: IProps) {
  const queryClient = useQueryClient();
  const { control, handleSubmit, reset } = useForm<ApprovalInputs>({
    resolver: zodResolver(ApprovalSchema),
    // defaultValues: {
    //   birsNumber: "",
    // },
  });

  const { mutateAsync: approveBasepa, isPending } = useApproveBasepa();
  const { mutateAsync: rejectBasepa, isPending: isRejecting } =
    useRejectBasepa();

  const processForm = async (data: any) => {
    console.log({ data });
    const requestPayload = {
      ...data,
    };

    try {
      const res = reject
        ? await rejectBasepa({
            requestPayload,
            id: selectedBasepa?.id,
          })
        : await approveBasepa({
            requestPayload,
            id: selectedBasepa?.id,
          });
      toast.success("Successful", { description: res?.data?.message });
      queryClient.invalidateQueries({ queryKey: [QueryKeys.GET_BASEPA] });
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
            <AlertDialogTitle>Confirm Details</AlertDialogTitle>
            <AlertDialogDescription className="flex flex-col space-y-2">
              <span> {message} </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <form onSubmit={handleSubmit(processForm)}>
            <div className="mb-4">
              <TextArea
                label="Comment"
                name="comment"
                control={control}
                placeholder="Input comment"
                rows={3}
              />
            </div>
            <AlertDialogFooter>
              <AlertDialogCancel
                disabled={isPending || isRejecting}
                onClick={handleClose}
              >
                Cancel
              </AlertDialogCancel>
              <Button
                className={`text-white ${reject ? "bg-red-600 hover:bg-red-700" : "bg-green-600 hover:bg-green-700"} `}
                type="submit"
                label={`${reject ? "Reject" : "Approve"}`}
                onClick={handleSubmit(processForm)}
                isLoading={isPending || isRejecting}
              />
            </AlertDialogFooter>
          </form>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
