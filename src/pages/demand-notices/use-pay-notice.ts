import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import useConfirmDemandNoticePayment from "@/api/demand-notices/use-confirm-demand-notice-payment";
import usePayDemandNotice from "@/api/demand-notices/use-pay-demand-notice";
import QueryKeys from "@/api/query-keys";
import { AWAITING_PAYSTACK_MESSAGE } from "@/hooks/use-confirm-payment-check";
import { getErrorMessage, isPaystackUnavailable } from "@/lib/api-error";

/** Reloads the payer's notices and payments after money may have moved. */
export function useReloadMyNotices() {
  const queryClient = useQueryClient();
  return () =>
    [
      QueryKeys.GET_MY_DEMAND_NOTICE,
      QueryKeys.GET_MY_DEMAND_NOTICES,
      QueryKeys.GET_MY_PAYMENTS,
    ].forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }));
}

/**
 * Pays a notice through the same Paystack checkout as applications, and the
 * "I have paid" check. Only the API decides whether money arrived.
 */
export default function usePayNotice(noticeNumber: string) {
  const reload = useReloadMyNotices();
  const pay = usePayDemandNotice();
  const confirm = useConfirmDemandNoticePayment();
  const [isRedirecting, setIsRedirecting] = useState(false);

  // Pressing Back on Paystack can restore this page exactly as it was left.
  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) setIsRedirecting(false);
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  const payNow = (amount?: number) =>
    pay.mutate(
      { noticeNumber, amount },
      {
        onSuccess: (payment) => {
          if (payment.status === "SUCCESS") {
            toast.success("Payment received");
            reload();
          } else if (payment.status === "PENDING" && payment.authorizationUrl) {
            // Same tab, so that Paystack can bring the payer back.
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
          if (error?.response?.status === 409) reload();
          toast.error(
            getErrorMessage(error),
            isPaystackUnavailable(error)
              ? { action: { label: "Retry", onClick: () => payNow(amount) } }
              : undefined,
          );
        },
      },
    );

  const confirmPaid = () =>
    confirm.mutate(noticeNumber, {
      onSuccess: (payment) => {
        reload();
        if (payment?.status === "SUCCESS") toast.success("Payment confirmed");
        else if (payment?.status === "FAILED")
          toast.error(payment.message || "Your payment did not go through.");
        else toast.info(AWAITING_PAYSTACK_MESSAGE);
      },
      onError: (error: any) => {
        reload();
        toast.error(
          error?.response?.status === 404
            ? "You haven't started a payment for this notice yet."
            : getErrorMessage(error),
        );
      },
    });

  return {
    payNow,
    isPaying: pay.isPending || isRedirecting,
    confirmPaid,
    isConfirming: confirm.isPending,
  };
}
