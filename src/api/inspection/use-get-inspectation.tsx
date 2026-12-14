import { useQuery } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import QueryKeys from "@/api/query-keys";

interface IParameters {
  [key: string]: any;
}

const url = `/inspection/paginated/inspection`;

export default function useGetInspection(
  requestParams: IParameters = {},
  enabled = true,
) {
  return useQuery({
    queryKey: [QueryKeys.GET_INSPECTION, requestParams],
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
    enabled,
  });
}
