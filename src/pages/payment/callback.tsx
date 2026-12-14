import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { AlertCircle, Clock, Loader2, XCircle } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import QueryKeys from "@/api/query-keys";
import useVerifyPayment from "@/api/payment/use-verify-payment";
import PaymentPanel from "@/components/payment/payment-panel";
import PaymentSuccess from "@/components/payment/payment-success";
import { Button, buttonVariants } from "@/components/ui/button";
import usePayNow from "@/hooks/use-pay-now";
import { getErrorMessage } from "@/lib/api-error";

const PaymentCallbackPage = () => {
  const [searchParams] = useSearchParams();
  const reference = searchParams.get("reference");
  // A new reference starts again from the first check.
  return <PaymentResult key={reference} reference={reference} />;
};

const PaymentResult = ({ reference }: { reference: string | null }) => {
  const queryClient = useQueryClient();
  const { payNow, isPaying, paidPayment } = usePayNow();
  const { payment, error, isUnconfirmed, checkAgain } =
    useVerifyPayment(reference);

  useEffect(() => {
    if (payment?.status === "SUCCESS") {
      queryClient.invalidateQueries({ queryKey: ["tracking"] });
      queryClient.invalidateQueries({ queryKey: [QueryKeys.GET_MY_PAYMENTS] });
    }
  }, [payment?.status, queryClient]);

  const applicationsLink = (
    <Link
      to="/tracking"
      className={buttonVariants({ variant: "outline", size: "lg" })}
    >
      My Applications
    </Link>
  );

  if (paidPayment) return <PaymentSuccess payment={paidPayment} />;

  if (!reference) {
    return (
      <PaymentPanel
        icon={<AlertCircle size={48} className="text-red-500" />}
        title="No payment reference"
        description="This link is incomplete. Open your application to see its payment status."
      >
        {applicationsLink}
      </PaymentPanel>
    );
  }

  if (error) {
    return (
      <PaymentPanel
        icon={<AlertCircle size={48} className="text-red-500" />}
        title="We could not check your payment"
        description={getErrorMessage(error)}
        details={[{ label: "Payment reference", value: reference }]}
      >
        <Button size="lg" onClick={checkAgain}>
          Check again
        </Button>
        {applicationsLink}
      </PaymentPanel>
    );
  }

  if (payment?.status === "SUCCESS")
    return <PaymentSuccess payment={payment} />;

  if (payment?.status === "FAILED") {
    return (
      <PaymentPanel
        icon={<XCircle size={48} className="text-red-500" />}
        title="Payment failed"
        description={payment.message || "Your payment did not go through."}
        details={[{ label: "Payment reference", value: payment.reference }]}
      >
        <Button
          size="lg"
          label="Try again"
          onClick={() => payNow(payment.trackingReference)}
          isLoading={isPaying}
          disabled={isPaying}
        />
        {applicationsLink}
      </PaymentPanel>
    );
  }

  if (payment && isUnconfirmed) {
    return (
      <PaymentPanel
        icon={<Clock size={48} className="text-amber-500" />}
        title="We haven't confirmed your payment yet"
        description="If you have paid, your bank may need a little more time. If you cancelled, you can continue the payment."
        details={[{ label: "Payment reference", value: payment.reference }]}
      >
        <Button size="lg" onClick={checkAgain} disabled={isPaying}>
          Check again
        </Button>
        <Button
          size="lg"
          variant="outline"
          label="Continue payment"
          onClick={() => payNow(payment.trackingReference)}
          isLoading={isPaying}
          disabled={isPaying}
        />
        {applicationsLink}
      </PaymentPanel>
    );
  }

  return (
    <PaymentPanel
      icon={<Loader2 size={48} className="animate-spin text-green-600" />}
      title="Confirming your payment..."
      description="This can take a few seconds. Please keep this page open."
      details={[{ label: "Payment reference", value: reference }]}
    />
  );
};

export default PaymentCallbackPage;
