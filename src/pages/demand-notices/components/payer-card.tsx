import type { DemandNotice } from "@/api/demand-notices/types";

export default function PayerCard({ notice }: { notice: DemandNotice }) {
  const rows: [string, string | null][] = [
    ["Name", notice.payerName],
    ["Business", notice.businessName],
    ["Address for service", notice.payerAddress],
    ["Email", notice.payerEmail],
    ["Phone", notice.payerPhone],
    ["ABSIN", notice.payerAbsin],
  ];
  return (
    <dl className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
      {rows
        .filter(([, value]) => value)
        .map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs text-slate-500">{label}</dt>
            <dd className="break-words font-medium">{value}</dd>
          </div>
        ))}
    </dl>
  );
}
