import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import { PaymentSettingsPayload, PaymentTestResult } from "./types";
import { unwrap } from "./unwrap";

/** Checks the given settings with Paystack without saving them. A blank secret key tests the saved one. */
export default function useTestPaymentSettings() {
  return useMutation({
    mutationFn: (payload: PaymentSettingsPayload) =>
      AuthHTTP.post("/api/settings/payment/test", payload).then((res) =>
        unwrap<PaymentTestResult>(res.data),
      ),
  });
}
