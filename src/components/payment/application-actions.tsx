import { Link } from "react-router-dom";
import { PaymentInfo } from "@/api/payment/types";
import { ApprovalStatus } from "@/lib/constants";
import useViewPermit from "@/hooks/use-view-permit";

interface IProps {
  status: string;
  payment?: PaymentInfo | null;
}

/** "Pay now", the permit, or a waiting note, for a row in a citizen's table. */
export default function ApplicationActions({ status, payment }: IProps) {
  const { viewPermit, loadingReference } = useViewPermit();

  if (payment?.paymentStatus === "UNPAID") {
    return (
      <Link
        to={`/payment/${payment.trackingReference}`}
        state={{ payment }}
        className="text-blue-500 underline"
      >
        Pay now
      </Link>
    );
  }
  if (status === ApprovalStatus.approved) {
    return payment?.trackingReference ? (
      <button
        type="button"
        onClick={() => viewPermit(payment.trackingReference)}
        disabled={!!loadingReference}
        className="text-green-600 underline disabled:opacity-50"
      >
        View / print permit
      </button>
    ) : (
      <Link to="/tracking" className="text-green-600 underline">
        My Applications
      </Link>
    );
  }
  if (status === ApprovalStatus.rejected) {
    return <span className="italic text-gray-500">Rejected</span>;
  }
  return <span className="italic text-gray-500">Awaiting review</span>;
}
