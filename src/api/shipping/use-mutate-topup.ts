import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";


const url = `api/operations/FundMerchantWallet`;

export default function useMutateFundWallet() {
  return useMutation({
    mutationFn: async (requestPayload: any) => {
      try {
        const res = await AuthHTTP.post(url, requestPayload);
        return res;
      } catch (error) {
        return Promise.reject(error);
      }
    },
  });
}
