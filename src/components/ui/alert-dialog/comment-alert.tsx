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

interface IProps {
  open: boolean;
  isPending?: boolean;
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
  isPending,
  message,
  selectedBusiness,
}: IProps) {
  const { control, handleSubmit } = useForm<ApprovalInputs>({
    resolver: zodResolver(ApprovalSchema),
    // defaultValues: {
    //   birsNumber: "",
    // },
  });

  const processForm = () => {};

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
              <AlertDialogCancel disabled={isPending} onClick={handleClose}>
                Cancel
              </AlertDialogCancel>
              <Button
                className={`text-white ${reject ? "bg-red-600 hover:bg-red-700" : "bg-green-600 hover:bg-green-700"} `}
                type="submit"
                label={`${reject ? "Reject" : "Approve"}`}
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
