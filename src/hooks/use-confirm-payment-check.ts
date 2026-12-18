import { toast } from "sonner";
import { Payment } from "@/api/payment/types";
import useConfirmPayment from "@/api/payment/use-confirm-payment";
import useRefreshPaymentStatus from "@/hooks/use-refresh-payment-status";
import { getErrorMessage } from "@/lib/api-error";

export const NO_PAYMENT_MESSAGE =
  "You haven't started a payment for this application yet.";
export const AWAITING_PAYSTACK_MESSAGE =
  "We haven't received confirmation from Paystack yet. If you paid, it will update within a few minutes.";

interface Options {
  /** Only a SUCCESS is announced; nothing else is shown. */
  quiet?: boolean;
  onConfirmed?: (payment: Payment) => void;
  /** The API has no payment for the application. */
  onNoPayment?: () => void;
}

/** "I have paid": checks with Paystack through the API and reloads the application if it is paid. */
export default function useConfirmPaymentCheck({
  quiet = false,
  onConfirmed,
  onNoPayment,
}: Options = {}) {
  const { mutate, isPending } = useConfirmPayment();
  const refresh = useRefreshPaymentStatus();

  const confirmPayment = (trackingReference: string) => {
    if (isPending) return;
    mutate(trackingReference, {
      onSuccess: (payment) => {
        if (payment.status === "SUCCESS") {
          toast.success("Payment confirmed");
          refresh();
          onConfirmed?.(payment);
        } else if (quiet) {
          return;
        } else if (payment.status === "PENDING") {
          toast.info(AWAITING_PAYSTACK_MESSAGE);
        } else {
          toast.error(payment.message || "Your payment did not go through.");
        }
      },
      onError: (error: any) => {
        if (quiet) return;
        if (error?.response?.status === 404) {
          toast.info(NO_PAYMENT_MESSAGE);
          onNoPayment?.();
          return;
        }
        // 409 means it is already paid: reload so the page says so.
        if (error?.response?.status === 409) refresh();
        toast.error(getErrorMessage(error));
      },
    });
  };

  return { confirmPayment, isConfirming: isPending };
}
