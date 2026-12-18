import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import { Payment } from "./types";

/** Where Paystack sends the applicant back to: this portal, whichever site it is. */
export const paymentCallbackUrl = () =>
  `${window.location.origin}/payment/callback`;

export default function useInitializePayment() {
  return useMutation({
    mutationFn: async (trackingReference: string): Promise<Payment> => {
      const res = await AuthHTTP.post(
        `/api/payment/applications/${encodeURIComponent(trackingReference)}/initialize`,
        { callbackUrl: paymentCallbackUrl() },
      );
      return res.data.data;
    },
  });
}
