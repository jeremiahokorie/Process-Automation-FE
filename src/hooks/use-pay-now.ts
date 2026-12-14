import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import QueryKeys from "@/api/query-keys";
import { Payment } from "@/api/payment/types";
import useInitializePayment from "@/api/payment/use-initialize-payment";
import { getErrorMessage, isPaystackUnavailable } from "@/lib/api-error";

/**
 * Starts or resumes payment for an application and sends the applicant to
 * Paystack. `paidPayment` is set instead when the API says it is already paid.
 */
export default function usePayNow() {
  const queryClient = useQueryClient();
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
        queryClient.invalidateQueries({
          queryKey: [QueryKeys.GET_MY_PAYMENTS],
        });
        if (payment.status === "SUCCESS") {
          queryClient.invalidateQueries({ queryKey: ["tracking"] });
          setPaidPayment(payment);
        } else if (payment.status === "PENDING" && payment.authorizationUrl) {
          setIsRedirecting(true);
          window.location.assign(payment.authorizationUrl);
        } else {
          toast.error(
            payment.message ||
              "We could not start your payment. Please try again.",
          );
        }
      },
      onError: (error: any) => {
        // 409 can mean it was paid elsewhere, so reload what the page shows.
        if (error?.response?.status === 409) {
          queryClient.invalidateQueries({ queryKey: ["tracking"] });
        }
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
