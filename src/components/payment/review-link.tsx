import { Link } from "react-router-dom";
import { PaymentInfo } from "@/api/payment/types";

/** Every application type is reviewed and approved from the inspection page. */
export default function ReviewLink({
  payment,
}: {
  payment?: PaymentInfo | null;
}) {
  const reference = payment?.trackingReference;
  return (
    <Link
      to={`/inspection${reference ? `?trackingReference=${encodeURIComponent(reference)}` : ""}`}
      className="text-blue-600 underline"
    >
      Review
    </Link>
  );
}
