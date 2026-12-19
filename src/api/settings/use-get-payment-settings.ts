import { useQuery } from "@tanstack/react-query";
import QueryKeys from "@/api/query-keys";
import AuthHTTP from "@/lib/http-client";
import { PaymentSettings } from "./types";
import { unwrap } from "./unwrap";

/** Super admins only; pass `enabled: false` for anyone else. */
export default function useGetPaymentSettings(enabled = true) {
  return useQuery({
    queryKey: [QueryKeys.GET_PAYMENT_SETTINGS],
    queryFn: () =>
      AuthHTTP.get("/api/settings/payment").then((res) =>
        unwrap<PaymentSettings>(res.data),
      ),
    enabled,
  });
}
