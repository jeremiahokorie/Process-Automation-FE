import { keepPreviousData, useQuery } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import QueryKeys from "@/api/query-keys";
import { PermitPage, PermitQuery } from "./types";

/** Every issued permit and licence, filtered and paged by the API. */
export default function useGetPermits(params: PermitQuery) {
  return useQuery<PermitPage>({
    queryKey: [QueryKeys.GET_PERMITS, params],
    queryFn: async () => {
      const res = await AuthHTTP.get("/api/permits", { params });
      return res.data.data;
    },
    placeholderData: keepPreviousData,
  });
}
