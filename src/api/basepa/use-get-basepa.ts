import { useQuery } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import QueryKeys from "@/api/query-keys";

interface IParameters {
  [key: string]: any;
}

const url = `/api/environment/paginated/getPermits`;

export default function useGetBasepa(
  requestParams: IParameters = {},
  enabled = true,
) {
  return useQuery({
    enabled,
    queryKey: [QueryKeys.GET_BASEPA, requestParams],
    queryFn: async () => {
      try {
        const res = await AuthHTTP.get(url, {
          params: {
            ...requestParams,
          },
        });
        return res?.data?.data;
      } catch (error) {
        return Promise.reject(error);
      }
    },
  });
}
