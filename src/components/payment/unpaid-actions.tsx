import { CreditCard } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import useHighlight, { HIGHLIGHT_CLASS } from "@/hooks/use-highlight";
import { cn } from "@/lib/utils";
import ConfirmPaymentButton from "./confirm-payment-button";

interface IProps {
  trackingReference: string;
  /** "stack" fills the width, for the details page's side card. */
  layout?: "row" | "stack";
}

/** "Pay now" and "I have paid", for an application whose paymentStatus is UNPAID. */
export default function UnpaidActions({
  trackingReference,
  layout = "row",
}: IProps) {
  const navigate = useNavigate();
  const { isHighlighted, highlight } = useHighlight();
  const isStack = layout === "stack";

  return (
    <div
      className={cn(
        "flex gap-2",
        isStack ? "flex-col" : "flex-wrap items-center",
      )}
    >
      <Button
        size={isStack ? "md" : "sm"}
        fullWidth={isStack}
        onClick={() => navigate(`/payment/${trackingReference}`)}
        className={cn(
          "gap-2 bg-green-600 text-white hover:bg-green-700",
          isHighlighted && HIGHLIGHT_CLASS,
        )}
      >
        <CreditCard size={isStack ? 16 : 14} />
        Pay now
      </Button>
      <ConfirmPaymentButton
        size={isStack ? "md" : "sm"}
        fullWidth={isStack}
        trackingReference={trackingReference}
        onNoPayment={highlight}
      />
    </div>
  );
}
