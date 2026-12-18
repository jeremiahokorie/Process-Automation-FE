import { useQuery } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import QueryKeys from "@/api/query-keys";

interface IParameters {
  [key: string]: any;
}

const url = `/dashboard/summary`;

export default function useGetDashboardSummary(
  requestParams: IParameters = {},
  enabled = true,
) {
  return useQuery({
    queryKey: [QueryKeys.GET_DASHBOARD_SUMMARY, requestParams],
    enabled,
    queryFn: async () => {
      try {
        const res = await AuthHTTP.get(url, {
          params: {
            ...requestParams,
          },
        });
        return res?.data;
      } catch (error) {
        return Promise.reject(error);
      }
    },
  });
}
