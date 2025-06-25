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
import verified from "../../../assets/verified.png";

interface IProps {
  open: boolean;
  title: string;
  isPending?: boolean;
  handleClose: () => void;
  handlePrint?: (waybillNumber: any) => void;
  reload: () => void;
  // successDetails: any;
  //   handleSubmit: () => void;
}

export default function PaymentRedirect({
  open,
  title,
  handleClose,
  reload,
  // handlePrint,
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
          {/* <div className="md:mt-2">
            <div className="flex justify-between items-center pt-3">
              <h3 className="font-bold">Total Amount</h3>
              <p> {nairaFormat.format(successDetails?.totalAmount)} </p>
            </div>
          </div> */}
          <AlertDialogFooter className="md:pt-3">
            <AlertDialogAction
              onClick={handleClose}
              className="bg-gray-600 hover:bg-teal-700 text-white w-full"
            >
              Home
            </AlertDialogAction>
            <Button
              onClick={reload}
              className="bg-teal-600 hover:bg-teal-700 text-white"
            >
              {title}
            </Button>
            {/* <div className="mb-3">
              <Button
                onClick={handlePrint}
                className="bg-teal-600 hover:bg-teal-700 text-white w-full"
              >
                Go To Checkout
              </Button>
            </div> */}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
