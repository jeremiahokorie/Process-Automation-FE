import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Payment } from "@/api/payment/types";
import useInitializePayment from "@/api/payment/use-initialize-payment";
import useRefreshPaymentStatus from "@/hooks/use-refresh-payment-status";
import { getErrorMessage, isPaystackUnavailable } from "@/lib/api-error";

/**
 * Starts or resumes payment for an application and sends the applicant to
 * Paystack. `paidPayment` is set instead when the API says it is already paid.
 */
export default function usePayNow() {
  const refresh = useRefreshPaymentStatus();
  const { mutate, isPending } = useInitializePayment();
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [paidPayment, setPaidPayment] = useState<Payment | null>(null);

  // Pressing Back on Paystack can restore this page exactly as it was left.
  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) setIsRedirecting(false);
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  const payNow = (trackingReference: string) => {
    mutate(trackingReference, {
      onSuccess: (payment) => {
        if (payment.status === "SUCCESS") {
          // An earlier attempt was paid: no need to go to Paystack.
          toast.success("Payment received");
          refresh();
          setPaidPayment(payment);
        } else if (payment.status === "PENDING" && payment.authorizationUrl) {
          // Same tab, so that Paystack can bring the applicant back.
          setIsRedirecting(true);
          window.location.href = payment.authorizationUrl;
        } else {
          toast.error(
            payment.message ||
              "We could not start your payment. Please try again.",
          );
        }
      },
      onError: (error: any) => {
        // 409 can mean it was paid elsewhere, so reload what the page shows.
        if (error?.response?.status === 409) refresh();
        toast.error(
          getErrorMessage(error),
          isPaystackUnavailable(error)
            ? {
                action: {
                  label: "Retry",
                  onClick: () => payNow(trackingReference),
                },
              }
            : undefined,
        );
      },
    });
  };

  return { payNow, isPaying: isPending || isRedirecting, paidPayment };
}
