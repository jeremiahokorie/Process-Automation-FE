import { useQuery } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import QueryKeys from "../query-keys";

interface IParameters {
  [key: string]: any;
}

const url = `api/operations/GetDashBoardCounter`;

export default function useGetDashboardCounter(
  requestParams: IParameters = {}
) {
  return useQuery({
    queryKey: [QueryKeys.GET_DASHBOARD_COUNTER, requestParams],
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
