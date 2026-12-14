import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Payment, PaymentStatus } from "@/api/payment/types";

const STYLES = {
  PAID: "bg-green-100 text-green-700 border-green-200",
  SUCCESS: "bg-green-100 text-green-700 border-green-200",
  UNPAID: "bg-amber-100 text-amber-700 border-amber-200",
  PENDING: "bg-amber-100 text-amber-700 border-amber-200",
  FAILED: "bg-red-100 text-red-700 border-red-200",
};

interface IProps {
  status: PaymentStatus | Payment["status"] | null | undefined;
}

/** Renders nothing when there is no status: that application needs no online payment. */
export default function PaymentStatusBadge({ status }: IProps) {
  if (!status) return null;
  return (
    <Badge
      variant="outline"
      className={cn("font-bold px-2 py-0", STYLES[status])}
    >
      {status}
    </Badge>
  );
}
