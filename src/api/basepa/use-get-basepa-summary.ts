import { useQuery } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import QueryKeys from "@/api/query-keys";

interface IParameters {
  [key: string]: any;
}

const url = `/api/environment/environment-summary`;

export default function useGetBasepaSummary(requestParams: IParameters = {}) {
  return useQuery({
    queryKey: [QueryKeys.GET_BASEPA_SUMMARY, requestParams],
    queryFn: async () => {
      try {
        const res = await AuthHTTP.get(url, {
          params: {
            ...requestParams,
          },
        });
        return res?.data?.data || res?.data;
      } catch (error) {
        return Promise.reject(error);
      }
    },
  });
}
