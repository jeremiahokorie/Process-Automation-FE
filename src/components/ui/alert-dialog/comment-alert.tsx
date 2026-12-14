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
import { TextArea } from "../forms";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "../button";
import useApproveBusiness from "@/api/business/use-approve-business";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import QueryKeys from "@/api/query-keys";
import useRejectBusiness from "@/api/business/use-reject-business";

interface IProps {
  open: boolean;
  // isPending?: boolean;
  handleClose: () => void;
  reject: boolean;
  message: string;
  selectedBusiness: any;
}

export const ApprovalSchema = z.object({
  comment: z.string().min(5, { message: "Commnet is required" }),
});

export type ApprovalInputs = z.infer<typeof ApprovalSchema>;

export default function CommentAlert({
  open,
  reject,
  handleClose,
  //   handleSubmit,
  // isPending,
  message,
  selectedBusiness,
}: IProps) {
  const queryClient = useQueryClient();
  const { control, handleSubmit, reset } = useForm<ApprovalInputs>({
    resolver: zodResolver(ApprovalSchema),
    defaultValues: {
      comment: "",
    },
  });

  const { mutateAsync: approveBusiness, isPending } = useApproveBusiness();
  const { mutateAsync: rejectBusiness, isPending: isRejecting } =
    useRejectBusiness();

  const processForm = async (data: any) => {
    console.log({ data });
    const requestPayload = {
      ...data,
    };
    try {
      const res = reject
        ? await rejectBusiness({
            requestPayload,
            businessNumber: selectedBusiness?.businessNumber,
          })
        : await approveBusiness({
            requestPayload,
            businessNumber: selectedBusiness?.businessNumber,
          });

      toast.success(
        reject ? "Successful" : "Business approved and Permit generated successfully!",
        { description: res?.data?.message }
      );
      queryClient.invalidateQueries({ queryKey: [QueryKeys.GET_BUSINESS] });
      handleClose();
      reset();
    } catch (error: any) {
      const { message } = error.response.data;
      toast.error(message);
    }
  };

  console.log({ selectedBusiness });
  console.log({ reject });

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
