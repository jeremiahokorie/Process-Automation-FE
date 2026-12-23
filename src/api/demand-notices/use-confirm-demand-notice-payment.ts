import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import { Payment } from "@/api/payment/types";
import { myNoticeUrl } from "./use-get-my-demand-notice";

/** "I have paid": asks the API to check unfinished payments with Paystack. */
export default function useConfirmDemandNoticePayment() {
  return useMutation({
    mutationFn: async (noticeNumber: string): Promise<Payment> => {
      const res = await AuthHTTP.post(
        `${myNoticeUrl(noticeNumber)}/payments/confirm`,
      );
      return res.data.data;
    },
  });
}
