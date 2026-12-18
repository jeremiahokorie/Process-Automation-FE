import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { AlertCircle, Clock, Loader2, XCircle } from "lucide-react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import QueryKeys from "@/api/query-keys";
import { Payment } from "@/api/payment/types";
import useVerifyPayment from "@/api/payment/use-verify-payment";
import ConfirmPaymentButton from "@/components/payment/confirm-payment-button";
import PaymentPanel from "@/components/payment/payment-panel";
import PaymentSuccess from "@/components/payment/payment-success";
import { Button, buttonVariants } from "@/components/ui/button";
import usePayNow from "@/hooks/use-pay-now";
import { getErrorMessage } from "@/lib/api-error";

const WAITING_MESSAGE = "We're waiting for confirmation from Paystack.";

/** Paystack returns the applicant here as ?trxref=PAY-…&reference=PAY-…. */
const PaymentCallbackPage = () => {
  const [searchParams] = useSearchParams();
  const reference = searchParams.get("reference") || searchParams.get("trxref");
  if (!reference) return <Navigate to="/tracking" replace />;
  // A new reference starts again from the first check.
  return <PaymentResult key={reference} reference={reference} />;
};

const PaymentResult = ({ reference }: { reference: string }) => {
  const queryClient = useQueryClient();
  const { payNow, isPaying, paidPayment } = usePayNow();
  const [confirmedPayment, setConfirmedPayment] = useState<Payment | null>(
    null,
  );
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

  const finished = paidPayment ?? confirmedPayment;
  if (finished) return <PaymentSuccess payment={finished} />;

  if (error) {
    const notFound = (error as any)?.response?.status === 404;
    return (
      <PaymentPanel
        icon={<AlertCircle size={48} className="text-red-500" />}
        title={
          notFound ? "Payment not found" : "We could not check your payment"
        }
        description={getErrorMessage(error)}
        details={[{ label: "Payment reference", value: reference }]}
      >
        {!notFound && (
          <Button size="lg" onClick={checkAgain}>
            Check again
          </Button>
        )}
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

  if (payment?.status === "PENDING") {
    const details = [
      { label: "Service", value: payment.serviceName },
      { label: "Application reference", value: payment.trackingReference },
      { label: "Payment reference", value: payment.reference },
    ];
    if (!isUnconfirmed) {
      return (
        <PaymentPanel
          icon={<Loader2 size={48} className="animate-spin text-amber-500" />}
          title="Confirming your payment…"
          description={`${WAITING_MESSAGE} This can take a minute with bank transfer or USSD. Please keep this page open.`}
          details={details}
        />
      );
    }
    // Checks ran out: not a failure, Paystack may still confirm it later.
    return (
      <PaymentPanel
        icon={<Clock size={48} className="text-amber-500" />}
        title="Waiting for Paystack"
        description={`${WAITING_MESSAGE} If you have paid, it will update within a few minutes.`}
        details={details}
      >
        <ConfirmPaymentButton
          size="lg"
          variant="primary"
          trackingReference={payment.trackingReference}
          onConfirmed={setConfirmedPayment}
        />
        <Link
          to={`/tracking/${payment.trackingReference}`}
          className={buttonVariants({ variant: "outline", size: "lg" })}
        >
          View application
        </Link>
      </PaymentPanel>
    );
  }

  return (
    <PaymentPanel
      icon={<Loader2 size={48} className="animate-spin text-green-600" />}
      title="Confirming your payment…"
      description="This can take a few seconds. Please keep this page open."
      details={[{ label: "Payment reference", value: reference }]}
    />
  );
};

export default PaymentCallbackPage;
