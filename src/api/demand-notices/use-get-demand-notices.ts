import { keepPreviousData, useQuery } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import QueryKeys from "@/api/query-keys";
import { NoticeQuery, NoticeSummary, SpringPage } from "./types";

/** Every demand notice, filtered and paged by the API. Staff only. */
export default function useGetDemandNotices(
  params: NoticeQuery,
  enabled = true,
) {
  return useQuery<SpringPage<NoticeSummary>>({
    queryKey: [QueryKeys.GET_DEMAND_NOTICES, params],
    queryFn: async () => {
      const res = await AuthHTTP.get("/api/demand-notices", { params });
      return res.data.data;
    },
    placeholderData: keepPreviousData,
    enabled,
  });
}
