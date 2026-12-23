import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  XCircle,
} from "lucide-react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import QueryKeys from "@/api/query-keys";
import { Payment, paymentTargetPath } from "@/api/payment/types";
import useVerifyPayment from "@/api/payment/use-verify-payment";
import ConfirmPaymentButton from "@/components/payment/confirm-payment-button";
import PaymentPanel from "@/components/payment/payment-panel";
import PaymentSuccess from "@/components/payment/payment-success";
import { Button, buttonVariants } from "@/components/ui/button";
import usePayNow from "@/hooks/use-pay-now";
import { getErrorMessage } from "@/lib/api-error";
import { nairaFormat } from "@/lib/helpers";
import useConfirmDemandNoticePayment from "@/api/demand-notices/use-confirm-demand-notice-payment";
import { AWAITING_PAYSTACK_MESSAGE } from "@/hooks/use-confirm-payment-check";
import { toast } from "sonner";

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
      queryClient.invalidateQueries({
        queryKey: [QueryKeys.GET_MY_DEMAND_NOTICE],
      });
      queryClient.invalidateQueries({
        queryKey: [QueryKeys.GET_MY_DEMAND_NOTICES],
      });
    }
  }, [payment?.status, queryClient]);

  // A demand notice is not an application: its payer goes back to the notice.
  if (payment?.serviceType === "DEMAND_NOTICE") {
    return (
      <NoticePaymentResult
        payment={payment}
        isUnconfirmed={isUnconfirmed}
        checkAgain={checkAgain}
      />
    );
  }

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

const SEND_BACK_DELAY = 4000;

/** The result of paying a demand notice; the payer pays again from the notice. */
function NoticePaymentResult({
  payment,
  isUnconfirmed,
  checkAgain,
}: {
  payment: Payment;
  isUnconfirmed: boolean;
  checkAgain: () => void;
}) {
  const navigate = useNavigate();
  const noticePath = paymentTargetPath(payment);
  const confirm = useConfirmDemandNoticePayment();
  const paid = payment.status === "SUCCESS";

  // Paid: back to the notice, which now shows the payment.
  useEffect(() => {
    if (!paid) return undefined;
    const timer = window.setTimeout(
      () => navigate(noticePath, { replace: true }),
      SEND_BACK_DELAY,
    );
    return () => window.clearTimeout(timer);
  }, [paid, navigate, noticePath]);

  const details = [
    { label: "Demand notice", value: payment.trackingReference },
    { label: "Amount", value: nairaFormat.format(payment.amount) },
    { label: "Payment reference", value: payment.reference },
  ];
  const noticeLink = (
    <Link
      to={noticePath}
      className={buttonVariants({
        variant: paid ? "primary" : "outline",
        size: "lg",
      })}
    >
      Back to the notice
    </Link>
  );

  if (paid) {
    return (
      <PaymentPanel
        icon={<CheckCircle2 size={48} className="text-green-600" />}
        title="Payment received"
        description="Taking you back to the notice…"
        details={details}
      >
        {noticeLink}
      </PaymentPanel>
    );
  }
  if (payment.status === "FAILED") {
    return (
      <PaymentPanel
        icon={<XCircle size={48} className="text-red-500" />}
        title="Payment failed"
        description={
          payment.message ||
          "Your payment did not go through. You can try again from the notice."
        }
        details={details}
      >
        {noticeLink}
      </PaymentPanel>
    );
  }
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
  return (
    <PaymentPanel
      icon={<Clock size={48} className="text-amber-500" />}
      title="Waiting for Paystack"
      description={`${WAITING_MESSAGE} If you have paid, it will update within a few minutes.`}
      details={details}
    >
      <Button
        size="lg"
        variant="primary"
        label="I have paid"
        loadingText="Checking"
        isLoading={confirm.isPending}
        disabled={confirm.isPending}
        onClick={() =>
          confirm.mutate(payment.trackingReference, {
            onSuccess: (latest) => {
              if (latest?.status === "SUCCESS") {
                toast.success("Payment confirmed");
                navigate(noticePath, { replace: true });
              } else {
                toast.info(AWAITING_PAYSTACK_MESSAGE);
                checkAgain();
              }
            },
            onError: (error) => toast.error(getErrorMessage(error)),
          })
        }
      />
      {noticeLink}
    </PaymentPanel>
  );
}

export default PaymentCallbackPage;
