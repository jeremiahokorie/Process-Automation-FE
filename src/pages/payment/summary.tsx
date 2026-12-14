import { AlertCircle, CheckCircle2, CreditCard, Loader2 } from "lucide-react";
import { Link, useLocation, useParams } from "react-router-dom";
import useGetFees from "@/api/payment/use-get-fees";
import { PaymentInfo, ServiceFee } from "@/api/payment/types";
import { useGetTrackingDetails } from "@/api/tracking/use-get-tracking-details";
import PaymentPanel from "@/components/payment/payment-panel";
import PaymentSuccess from "@/components/payment/payment-success";
import { Button, buttonVariants } from "@/components/ui/button";
import usePayNow from "@/hooks/use-pay-now";
import { getErrorMessage } from "@/lib/api-error";
import { nairaFormat } from "@/lib/helpers";

const findFee = (fees: ServiceFee[] | undefined, service?: string) =>
  fees?.find((fee) => fee.serviceType === service || fee.name === service);

const PaymentSummaryPage = () => {
  const { trackingReference = "" } = useParams();
  const location = useLocation();
  const { payNow, isPaying, paidPayment } = usePayNow();

  // Present when the applicant has just submitted the form.
  const statePayment = location.state?.payment as PaymentInfo | undefined;
  const submitted =
    statePayment?.trackingReference === trackingReference
      ? statePayment
      : undefined;

  const details = useGetTrackingDetails(trackingReference);
  const fees = useGetFees();

  if (paidPayment) return <PaymentSuccess payment={paidPayment} />;

  const applicationsLink = (label: string) => (
    <Link
      to="/tracking"
      className={buttonVariants({ variant: "outline", size: "lg" })}
    >
      {label}
    </Link>
  );

  if (!submitted && details.isLoading) {
    return (
      <PaymentPanel
        icon={<Loader2 size={48} className="animate-spin text-green-600" />}
        title="Loading payment details..."
      />
    );
  }

  if (!submitted && !details.data) {
    return (
      <PaymentPanel
        icon={<AlertCircle size={48} className="text-red-500" />}
        title="We could not load this application"
        description={getErrorMessage(details.error)}
      >
        <Button size="lg" onClick={() => details.refetch()}>
          Try again
        </Button>
        {applicationsLink("My Applications")}
      </PaymentPanel>
    );
  }

  // The tracking API has the latest status; the submission is only a first answer.
  const paymentStatus = details.data
    ? details.data.paymentStatus
    : submitted?.paymentStatus;

  if (paymentStatus !== "UNPAID") {
    return (
      <PaymentPanel
        icon={<CheckCircle2 size={48} className="text-green-600" />}
        title={
          paymentStatus === "PAID"
            ? "This application has been paid for"
            : "No online payment is needed"
        }
        description={`Reference: ${trackingReference}`}
      >
        <Link
          to={`/tracking/${trackingReference}`}
          className={buttonVariants({ size: "lg" })}
        >
          View application
        </Link>
      </PaymentPanel>
    );
  }

  const fee = findFee(
    fees.data,
    submitted?.serviceType ?? details.data?.serviceName,
  );
  const amount = submitted?.amount ?? fee?.amount ?? null;

  const renderAmount = () => {
    if (amount !== null) return nairaFormat.format(amount);
    if (fees.isLoading) return "Loading...";
    return fees.isError ? "Could not load the fee" : "Not available yet";
  };

  return (
    <PaymentPanel
      icon={<CreditCard size={48} className="text-green-600" />}
      title="Payment summary"
      description={
        amount === null && fees.isSuccess
          ? "The fee for this service is not available yet. Please check back later."
          : "Your application was received. It will be reviewed once you have paid."
      }
      details={[
        {
          label: "Service",
          value: fee?.name ?? details.data?.serviceName ?? "—",
        },
        { label: "Application reference", value: trackingReference },
        { label: "Amount", value: renderAmount() },
      ]}
    >
      {amount === null && fees.isError ? (
        <Button size="lg" onClick={() => fees.refetch()}>
          Reload fee
        </Button>
      ) : (
        <Button
          size="lg"
          className="bg-green-600 text-white hover:bg-green-700"
          label="Pay now"
          onClick={() => payNow(trackingReference)}
          isLoading={isPaying}
          disabled={isPaying || amount === null}
        />
      )}
      {applicationsLink("Pay later")}
    </PaymentPanel>
  );
};

export default PaymentSummaryPage;
