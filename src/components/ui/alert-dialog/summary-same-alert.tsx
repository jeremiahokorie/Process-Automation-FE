import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "../button";
import { nairaFormat } from "@/lib/helpers";
import verified from "../../../assets/verified.png";

interface IProps {
  open: boolean;
  isPending?: boolean;
  handleClose: () => void;
  handlePrint: (waybillNumber: any) => void;
  reload: () => void;
  successDetails: any;
  //   handleSubmit: () => void;
}

export default function SummaryAlertSameDay({
  open,
  handleClose,
  successDetails,
  reload,
  handlePrint,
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
                {" "}
                {successDetails?.message}!{" "}
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="md:mt-2">
            <div className="flex justify-between items-center">
              <h3 className="font-bold">Waybill Number</h3>
              <p> {successDetails?.waybillNumber} </p>
            </div>
            <div className="flex justify-between items-center">
              <h3 className="font-bold">Reference No</h3>
              <p> {successDetails?.reference} </p>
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
              Home
            </AlertDialogAction>
            <div className="mb-3">
              <Button
                onClick={reload}
                className="bg-deepblue hover:bg-deepblue text-white w-full"
              >
                New Shipment
              </Button>
            </div>
            <div className="mb-3">
              <Button
                // onClick={() => handlePrint(successDetails?.waybillNumber)}
                onClick={handlePrint}
                className="bg-deepblue hover:bg-deepblue text-white w-full"
              >
                Print WayBill
              </Button>
            </div>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
