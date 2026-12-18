import { useQuery } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import QueryKeys from "@/api/query-keys";
import { PaymentPage } from "./types";

const url = `/api/payment/my-payments`;

export default function useGetMyPayments(
  params: { page: number; size: number },
  enabled = true,
) {
  return useQuery<PaymentPage>({
    enabled,
    queryKey: [QueryKeys.GET_MY_PAYMENTS, params],
    queryFn: async () => {
      const res = await AuthHTTP.get(url, { params });
      return res?.data?.data;
    },
  });
}
