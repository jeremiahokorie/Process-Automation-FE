import { useQuery } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import QueryKeys from "@/api/query-keys";
import { ServiceFee } from "./types";

const url = `/api/payment/fees`;

export default function useGetFees() {
  return useQuery<ServiceFee[]>({
    queryKey: [QueryKeys.GET_PAYMENT_FEES],
    queryFn: async () => {
      const res = await AuthHTTP.get(url);
      return res?.data?.data ?? [];
    },
  });
}
