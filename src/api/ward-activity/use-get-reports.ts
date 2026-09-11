import { useQuery } from "@tanstack/react-query";
import QueryKeys from "@/api/query-keys";
import AuthHTTP from "@/lib/http-client";
import { GetReportsParams, WardActivityReport } from "./types";

interface ApiListResponse<T> {
  data?: T[];
  content?: T[];
}

const url = "/reports";

export default function useGetWardActivityReports(
  requestParams: GetReportsParams = {}
) {
  return useQuery({
    queryKey: [QueryKeys.GET_WARD_ACTIVITY_REPORTS, requestParams],
    queryFn: async (): Promise<WardActivityReport[]> => {
      try {
        const res = await AuthHTTP.get<ApiListResponse<WardActivityReport> | WardActivityReport[]>(url, {
          params: {
            ...requestParams,
          },
        });

        const payload = res?.data;

        if (Array.isArray(payload)) return payload;
        if (Array.isArray(payload?.data)) return payload.data;
        if (Array.isArray(payload?.content)) return payload.content;

        return [];
      } catch (error) {
        return Promise.reject(error);
      }
    },
  });
}
