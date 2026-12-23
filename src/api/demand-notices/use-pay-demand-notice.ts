import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import { Payment } from "@/api/payment/types";
import { paymentCallbackUrl } from "@/api/payment/use-initialize-payment";
import { myNoticeUrl } from "./use-get-my-demand-notice";

/** Starts paying a notice online: the whole balance, or `amount` of it. */
export default function usePayDemandNotice() {
  return useMutation({
    mutationFn: async ({
      noticeNumber,
      amount,
    }: {
      noticeNumber: string;
      amount?: number;
    }): Promise<Payment> => {
      const res = await AuthHTTP.post(`${myNoticeUrl(noticeNumber)}/payments`, {
        amount,
        callbackUrl: paymentCallbackUrl(),
      });
      return res.data.data;
    },
  });
}
