import type { NoticePayment } from "@/api/demand-notices/types";
import { formatNaira } from "@/lib/demand-notices";
import { formatMoment } from "./format";

export default function PaymentsList({
  payments,
}: {
  payments: NoticePayment[];
}) {
  if (!payments.length) {
    return <p className="text-sm text-slate-500">No payments yet.</p>;
  }
  return (
    <ul className="divide-y rounded-md border text-sm">
      {payments.map((payment) => (
        <li
          key={`${payment.source}-${payment.reference}`}
          className="flex flex-wrap items-center justify-between gap-2 p-3"
        >
          <div>
            <p className="font-medium">{formatNaira(payment.amount)}</p>
            <p className="font-mono text-xs text-slate-500">
              {payment.reference}
            </p>
            {payment.source === "CARRIED_FORWARD" && (
              <p className="text-xs text-slate-600">
                Carried over from the notice this one revised
              </p>
            )}
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-500">
              {formatMoment(payment.receivedAt)}
            </p>
            {payment.excess > 0 && (
              <p className="text-xs font-semibold text-orange-700">
                Overpaid {formatNaira(payment.excess)}: refund due
              </p>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
