import { useEffect, useRef } from "react";
import useGetMyPayments from "@/api/payment/use-get-my-payments";
import useConfirmPaymentCheck from "@/hooks/use-confirm-payment-check";

// my-payments has no filter by application; its newest payments are enough here.
const RECENT_PAYMENTS = { page: 0, size: 100 };

/**
 * Once per visit, quietly asks the API to check an unpaid application that the
 * applicant has started paying for, in case they closed Paystack's tab after
 * paying. Only a confirmed payment is announced.
 */
export default function useAutoConfirmPayment(
  trackingReference: string | undefined,
  isUnpaid: boolean,
) {
  const checkedFor = useRef<string>();
  const enabled = !!trackingReference && isUnpaid;
  const { data } = useGetMyPayments(RECENT_PAYMENTS, enabled);
  const { confirmPayment } = useConfirmPaymentCheck({ quiet: true });

  const hasTried = !!data?.content?.some(
    (payment) => payment.trackingReference === trackingReference,
  );

  useEffect(() => {
    if (!enabled || !hasTried || checkedFor.current === trackingReference) {
      return;
    }
    checkedFor.current = trackingReference;
    confirmPayment(trackingReference!);
    // confirmPayment changes every render; the ref keeps this to one call.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, hasTried, trackingReference]);
}
