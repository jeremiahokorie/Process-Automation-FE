import { CheckCircle2 } from "lucide-react";
import { format } from "date-fns";
import { Link } from "react-router-dom";
import { Payment } from "@/api/payment/types";
import { buttonVariants } from "@/components/ui/button";
import { nairaFormat } from "@/lib/helpers";
import { cn } from "@/lib/utils";
import PaymentPanel from "./payment-panel";

export default function PaymentSuccess({ payment }: { payment: Payment }) {
  return (
    <PaymentPanel
      icon={<CheckCircle2 size={48} className="text-green-600" />}
      title="Payment received"
      description="Your application will now be reviewed."
      details={[
        { label: "Service", value: payment.serviceName },
        { label: "Amount", value: nairaFormat.format(payment.amount) },
        { label: "Application reference", value: payment.trackingReference },
        { label: "Payment reference", value: payment.reference },
        {
          label: "Date",
          value: format(
            new Date(payment.paidAt ?? payment.createdAt),
            "do MMMM, yyyy h:mm a",
          ),
        },
      ]}
    >
      <Link
        to={`/tracking/${payment.trackingReference}`}
        className={cn(
          buttonVariants({ size: "lg" }),
          "bg-green-600 text-white hover:bg-green-700",
        )}
      >
        View application
      </Link>
    </PaymentPanel>
  );
}
