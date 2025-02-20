import { MoreHorizontal } from "lucide-react";
import LoadingSpinner from "@/assets/icons/loading-spinner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  // AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface IProps {
  open: boolean;
  isPending?: boolean;
  handleClose: () => void;
  handleSubmit: () => void;
}

export default function ConfirmAlert({
  open,
  handleClose,
  handleSubmit,
  isPending,
}: IProps) {
  return (
    <div>
      <AlertDialog open={open} onOpenChange={handleClose}>
        <AlertDialogContent className="border-border text-foreground">
          <AlertDialogHeader className="flex">
            <AlertDialogTitle>Confirm Details</AlertDialogTitle>
            <AlertDialogDescription className="flex flex-col space-y-2">
              <span>Would you like to proceed with the shipment?</span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending} onClick={handleClose}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={isPending}
              onClick={handleSubmit}
              className="bg-green-800 text-white hover:bg-green-800"
            >
              {isPending ? (
                <div className="flex items-center gap-2">
                  <LoadingSpinner className="text-blue-brand" />
                  <div className="flex items-center">
                    <span className="capitalize">Processing</span>
                    <MoreHorizontal size={25} className="animate-pulse" />
                  </div>
                </div>
              ) : (
                "Submit"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
