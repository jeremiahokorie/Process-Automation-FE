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
import { nairaFormat } from "@/lib/helpers";
import verified from "../../../assets/verified.png";

interface IProps {
  open: boolean;
  isPending?: boolean;
  handleClose: () => void;
  handlePrint?: (waybillNumber: any) => void;
  reload: () => void;
  successDetails: any;
  //   handleSubmit: () => void;
}

export default function SummaryAlert({
  open,
  handleClose,
  successDetails,
  reload,
  handlePrint,
  //   handleSubmit,
  //   isPending,
}: IProps) {
  return (
    <div>
      <AlertDialog open={open} onOpenChange={handleClose}>
        <AlertDialogContent className="border-border text-foreground">
          <AlertDialogHeader className="flex">
            <AlertDialogTitle className="flex items-center justify-center">
              <img src={verified} alt="verified" />
            </AlertDialogTitle>
            <AlertDialogDescription className="flex flex-col">
              <span className="text-black font-normal text-center text-base">
                Successfully Submitted!
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="md:mt-2">
            <div className="flex justify-between items-center">
              <h3 className="font-bold">Waybill Number</h3>
              <p> {successDetails?.waybillNumber} </p>
            </div>
            <div className="flex justify-between items-center">
              <h3 className="font-bold">Order No</h3>
              <p> {successDetails?.orderNo} </p>
            </div>
            <div className="flex justify-between items-center">
              <h3 className="font-bold">Total Amount</h3>
              <p> {nairaFormat.format(successDetails?.totalAmount)} </p>
            </div>
          </div>
          <AlertDialogFooter className="md:pt-3">
            <AlertDialogAction
              onClick={handleClose}
              className="bg-deepblue hover:bg-deepblue text-white"
            >
              Dashboard
            </AlertDialogAction>
            <Button
              onClick={reload}
              className="bg-deepblue hover:bg-deepblue text-white md:my-0 my-3"
            >
              New Shipment Request
            </Button>
            <Button
              onClick={handlePrint}
              className="bg-deepblue hover:bg-deepblue text-white"
            >
              Print WayBill
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
