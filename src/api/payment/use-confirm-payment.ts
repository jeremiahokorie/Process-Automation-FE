import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import { Payment } from "./types";

/** Asks the API to check with Paystack now; returns the application's latest payment. */
export default function useConfirmPayment() {
  return useMutation({
    mutationFn: async (trackingReference: string): Promise<Payment> => {
      const res = await AuthHTTP.post(
        `/api/payment/applications/${encodeURIComponent(trackingReference)}/confirm`,
      );
      return res.data.data;
    },
  });
}
