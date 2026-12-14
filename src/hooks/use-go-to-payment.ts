import { useNavigate } from "react-router-dom";
import { PaymentInfo } from "@/api/payment/types";

/** Opens the payment summary using the body of a submission response. */
export default function useGoToPayment() {
  const navigate = useNavigate();

  return (responseBody: any) => {
    const payment: PaymentInfo | undefined =
      responseBody?.data?.payment ?? responseBody?.payment;

    if (payment?.trackingReference) {
      navigate(`/payment/${payment.trackingReference}`, { state: { payment } });
    } else {
      navigate("/tracking");
    }
  };
}
