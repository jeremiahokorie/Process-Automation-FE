import { RefreshCw } from "lucide-react";
import { Button, ButtonProps } from "@/components/ui/button";
import useConfirmPaymentCheck from "@/hooks/use-confirm-payment-check";
import { Payment } from "@/api/payment/types";

interface IProps extends Omit<ButtonProps, "onClick"> {
  trackingReference: string;
  onConfirmed?: (payment: Payment) => void;
  onNoPayment?: () => void;
}

/** The secondary "I have paid" button beside "Pay now" on an unpaid application. */
export default function ConfirmPaymentButton({
  trackingReference,
  onConfirmed,
  onNoPayment,
  variant = "outline",
  ...props
}: IProps) {
  const { confirmPayment, isConfirming } = useConfirmPaymentCheck({
    onConfirmed,
    onNoPayment,
  });

  return (
    <Button
      type="button"
      variant={variant}
      icon={RefreshCw}
      label="I have paid"
      loadingText="Checking"
      isLoading={isConfirming}
      disabled={isConfirming}
      aria-busy={isConfirming}
      onClick={() => confirmPayment(trackingReference)}
      {...props}
    />
  );
}
