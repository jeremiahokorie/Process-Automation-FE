import { keepPreviousData, useQuery } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import QueryKeys from "@/api/query-keys";
import { NoticeSummary, SpringPage } from "./types";

/** The signed-in payer's issued notices, newest first. */
export default function useGetMyDemandNotices(params: {
  page: number;
  size: number;
}) {
  return useQuery<SpringPage<NoticeSummary>>({
    queryKey: [QueryKeys.GET_MY_DEMAND_NOTICES, params],
    queryFn: async () => {
      const res = await AuthHTTP.get("/api/demand-notices/mine", { params });
      return res.data.data;
    },
    placeholderData: keepPreviousData,
  });
}
