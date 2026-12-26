import type { DemandNotice } from "@/api/demand-notices/types";
import { formatNaira } from "@/lib/demand-notices";
import { formatDay } from "./format";

/** The liabilities with what was paid, waived and conceded, and the balance. */
export default function LiabilitiesTable({ notice }: { notice: DemandNotice }) {
  const waived = notice.lines.reduce((sum, line) => sum + line.waived, 0);
  const conceded = notice.lines.reduce((sum, line) => sum + line.conceded, 0);
  const paid = notice.lines.reduce((sum, line) => sum + line.paid, 0);
  return (
    <div className="overflow-x-auto rounded-md border">
      <table className="w-full min-w-[820px] text-sm [&_td.text-right]:whitespace-nowrap">
        <caption className="sr-only">Liabilities</caption>
        <thead className="bg-slate-50 text-left text-xs uppercase text-slate-600">
          <tr>
            <th rowSpan={2} className="p-2">
              #
            </th>
            <th rowSpan={2} className="p-2">
              Liability, period and legal basis
            </th>
            <th rowSpan={2} className="p-2 text-right">
              Principal
            </th>
            <th rowSpan={2} className="p-2 text-right">
              Penalty
            </th>
            <th rowSpan={2} className="p-2 text-right">
              Interest
            </th>
            <th rowSpan={2} className="p-2 text-right">
              Total
            </th>
            <th colSpan={4} className="border-l p-2 text-center">
              Paid / waived / conceded / balance
            </th>
          </tr>
          <tr>
            <th className="border-l p-2 text-right">Paid</th>
            <th className="p-2 text-right">Waived</th>
            <th className="p-2 text-right">Conceded</th>
            <th className="p-2 text-right">Balance</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {notice.lines.map((line) => (
            <tr key={line.lineNo} className="align-top">
              <td className="p-2">{line.lineNo}</td>
              <td className="min-w-44 max-w-64 p-2">
                <p className="font-medium">{line.mdaName}</p>
                <p className="text-xs text-slate-600">
                  {line.revenueHeadName}{" "}
                  <span className="font-mono">({line.revenueHeadCode})</span>
                </p>
                {line.description && (
                  <p className="text-xs text-slate-500">{line.description}</p>
                )}
                <p className="mt-1 text-xs">
                  {formatDay(line.periodFrom)} – {formatDay(line.periodTo)}
                </p>
                <p className="break-words text-xs text-slate-600">
                  Legal basis: {line.legalBasis}
                </p>
              </td>
              <td className="p-2 text-right">{formatNaira(line.principal)}</td>
              <td className="p-2 text-right">{formatNaira(line.penalty)}</td>
              <td className="p-2 text-right">{formatNaira(line.interest)}</td>
              <td className="p-2 text-right font-medium">
                {formatNaira(line.total)}
              </td>
              <td className="border-l p-2 text-right">
                {formatNaira(line.paid)}
              </td>
              <td className="p-2 text-right">{formatNaira(line.waived)}</td>
              <td className="p-2 text-right">{formatNaira(line.conceded)}</td>
              <td className="p-2 text-right font-semibold">
                {formatNaira(line.balance)}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot className="border-t-2 text-sm">
          <tr>
            <th colSpan={5} className="p-2 text-right font-medium">
              Total
            </th>
            <td className="p-2 text-right font-medium">
              {formatNaira(notice.total)}
            </td>
            <td colSpan={4} className="border-l" />
          </tr>
          <tr>
            <th colSpan={5} className="p-2 text-right font-medium">
              Less waivers and concessions
            </th>
            <td className="p-2 text-right">({formatNaira(notice.reduced)})</td>
            <td className="border-l" />
            <td className="p-2 text-right text-xs text-slate-500">
              {formatNaira(waived)}
            </td>
            <td className="p-2 text-right text-xs text-slate-500">
              {formatNaira(conceded)}
            </td>
            <td />
          </tr>
          <tr>
            <th colSpan={5} className="p-2 text-right font-medium">
              Less paid
            </th>
            <td className="p-2 text-right">({formatNaira(notice.paid)})</td>
            <td className="border-l p-2 text-right text-xs text-slate-500">
              {formatNaira(paid)}
            </td>
            <td colSpan={3} />
          </tr>
          <tr className="bg-slate-50 text-base">
            <th colSpan={5} className="p-2 text-right font-bold">
              Balance
            </th>
            <td className="p-2 text-right font-bold">
              {formatNaira(notice.balance)}
            </td>
            <td colSpan={4} className="border-l" />
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
