import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

interface IProps {
  open: boolean;
  title: string;
  description: string;
  actionLabel?: string;
  /** Shown beside the buttons when the deletion failed. */
  error?: string;
  isPending?: boolean;
  handleClose: () => void;
  handleDelete: () => void;
}

export default function DeleteAlert({
  open,
  title,
  description,
  actionLabel = "Delete",
  error,
  isPending,
  handleClose,
  handleDelete,
}: IProps) {
  return (
    <AlertDialog open={open} onOpenChange={handleClose}>
      <AlertDialogContent className="border-border text-foreground">
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
          <Button
            type="button"
            label={actionLabel}
            onClick={handleDelete}
            isLoading={isPending}
            disabled={isPending}
            className="bg-red-600 text-white hover:bg-red-700"
          />
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
