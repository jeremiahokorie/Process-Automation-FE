import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import { Payment } from "./types";

export default function useInitializePayment() {
  return useMutation({
    mutationFn: async (trackingReference: string): Promise<Payment> => {
      const res = await AuthHTTP.post(
        `/api/payment/applications/${encodeURIComponent(trackingReference)}/initialize`,
      );
      return res.data.data;
    },
  });
}
