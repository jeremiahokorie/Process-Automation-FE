import { keepPreviousData, useQuery } from "@tanstack/react-query";
import QueryKeys from "@/api/query-keys";
import AuthHTTP from "@/lib/http-client";
import { ReportFilters, ReportPreview } from "./types";

const url = `/api/reporting/preview`;

export default function useGetReportPreview(
  filters: ReportFilters,
  page: number,
  size: number,
) {
  return useQuery<ReportPreview>({
    queryKey: [QueryKeys.GET_REPORT_PREVIEW, filters, page, size],
    queryFn: async () => {
      const res = await AuthHTTP.get(url, {
        params: { ...filters, page, size },
      });
      return res.data.data;
    },
    placeholderData: keepPreviousData,
    // Reports run only when asked for, not when the user returns to the tab.
    refetchOnWindowFocus: false,
    // The next person to sign in on this browser must not see a cached report.
    gcTime: 0,
    // A refused or invalid report will not succeed on a second try.
    retry: (failureCount, error: any) =>
      !(error?.response?.status < 500) && failureCount < 2,
  });
}
