import {
  AlertDialog,
  AlertDialogAction,
  // AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  // AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "../button";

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
            <AlertDialogAction
              onClick={handleClose}
              className="bg-deepblue hover:bg-deepblue text-white"
            >
              Dashboard
            </AlertDialogAction>
            <Button
              onClick={reload}
              className="bg-flame text-white hover:bg-flame"
            >
              New Shipment Request
            </Button>
            <AlertDialogAction className="bg-flame text-white hover:bg-flame">
              Print WayBill
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
