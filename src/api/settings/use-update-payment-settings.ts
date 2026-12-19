import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import { PaymentSettings, PaymentSettingsPayload } from "./types";
import { unwrap } from "./unwrap";

export default function useUpdatePaymentSettings() {
  return useMutation({
    mutationFn: (payload: PaymentSettingsPayload) =>
      AuthHTTP.put("/api/settings/payment", payload).then((res) =>
        unwrap<PaymentSettings>(res.data),
      ),
  });
}
