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
  reload: () => void;
  successDetails: any;
  //   handleSubmit: () => void;
}

export default function SummaryAlert({
  open,
  handleClose,
  successDetails,
  reload,
  //   handleSubmit,
  //   isPending,
}: IProps) {
  return (
    <div>
      <AlertDialog open={open} onOpenChange={handleClose}>
        <AlertDialogContent className="border-border text-foreground">
          <AlertDialogHeader className="flex">
            <AlertDialogTitle>Success</AlertDialogTitle>
            <AlertDialogDescription className="flex flex-col space-y-2">
              <span>Pickup Request Successful</span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div>
            <div className="flex justify-between items-center">
              <h3>Waybill Number</h3>
              <p> {successDetails?.waybillNumber} </p>
            </div>
            <div className="flex justify-between items-center">
              <h3>Order No</h3>
              <p> {successDetails?.orderNo} </p>
            </div>
            <div className="flex justify-between items-center">
              <h3>Total Amount</h3>
              <p> {successDetails?.totalAmount} </p>
            </div>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={reload}>
              New Shipment Request
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleClose}>
              Dashboard
            </AlertDialogAction>
            <AlertDialogAction>Print WayBill</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
