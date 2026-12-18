import { keepPreviousData, useQuery } from "@tanstack/react-query";
import QueryKeys from "@/api/query-keys";
import AuthHTTP from "@/lib/http-client";
import { GetReportsParams, WardActivityReport } from "./types";

export interface WardActivityReportsPage {
  content: WardActivityReport[];
  totalPages: number;
  totalElements: number;
}

const url = "/reports";

/** Newest first. `page` starts at 0; without `size` the API sends 20. */
export default function useGetWardActivityReports(
  requestParams: GetReportsParams & { page?: number; size?: number } = {},
  enabled = true,
) {
  return useQuery({
    queryKey: [QueryKeys.GET_WARD_ACTIVITY_REPORTS, requestParams],
    enabled,
    placeholderData: keepPreviousData,
    queryFn: async (): Promise<WardActivityReportsPage> => {
      const res = await AuthHTTP.get(url, {
        params: { sort: "date,desc", ...requestParams },
      });
      const payload = res?.data;
      // A Spring page; older builds sent a plain list.
      const content: WardActivityReport[] = Array.isArray(payload)
        ? payload
        : (payload?.content ?? payload?.data ?? []);
      return {
        content,
        totalPages: payload?.totalPages ?? 1,
        totalElements: payload?.totalElements ?? content.length,
      };
    },
  });
}
