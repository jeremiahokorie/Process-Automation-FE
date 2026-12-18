import { useQueries } from "@tanstack/react-query";
import QueryKeys from "@/api/query-keys";
import AuthHTTP from "@/lib/http-client";
import { getReceivedTotal, PaymentPeriod } from "@/pages/Home/dashboard-stats";
import { ReportPreview } from "./types";

const url = `/api/reporting/preview`;

/**
 * Money received in each period, from the payments report's total. The API
 * counts only successful payments, and covers everyone's payments only for
 * super admins and holders of REPORT_GEN.
 */
export default function useGetPaymentTotals(
  periods: PaymentPeriod[],
  enabled = true,
) {
  return useQueries({
    queries: periods.map(({ startDate, endDate }) => ({
      queryKey: [QueryKeys.GET_PAYMENT_TOTALS, startDate, endDate],
      queryFn: async () => {
        const res = await AuthHTTP.get(url, {
          params: { source: "PAYMENTS", startDate, endDate, page: 0, size: 1 },
        });
        return getReceivedTotal((res.data.data as ReportPreview)?.totals);
      },
      enabled,
      // The next person to sign in on this browser must not see these totals.
      gcTime: 0,
    })),
  });
}
