import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface IProps {
  open: boolean;
  title: string;
  description: string;
  actionLabel: string;
  handleClose: () => void;
  handleSubmit: () => void;
}

/** Closes as soon as the user confirms, so show progress and errors on the page. */
export default function ConfirmAlert({
  open,
  title,
  description,
  actionLabel,
  handleClose,
  handleSubmit,
}: IProps) {
  return (
    <AlertDialog open={open} onOpenChange={handleClose}>
      <AlertDialogContent className="border-border text-foreground">
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleSubmit}
            className="bg-green-800 text-white hover:bg-green-800"
          >
            {actionLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
