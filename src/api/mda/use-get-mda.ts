import { useQuery } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import QueryKeys from "@/api/query-keys";

interface IParameters {
  [key: string]: any;
}

const url = `/auth/mda`;

export default function useGetMDA(requestParams: IParameters = {}) {
  return useQuery({
    queryKey: [QueryKeys.GET_MDA, requestParams],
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
