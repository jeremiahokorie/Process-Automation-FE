import { useQuery } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import QueryKeys from "@/api/query-keys";
import { RevenueItemOption } from "./types";

/** The revenue items that can be billed for an MDA, sorted by name. */
export default function useGetRevenueItems(mdaId?: number | string) {
  return useQuery<RevenueItemOption[]>({
    queryKey: [QueryKeys.GET_DEMAND_NOTICE_REVENUE_ITEMS, String(mdaId)],
    queryFn: async () => {
      const res = await AuthHTTP.get("/api/demand-notices/revenue-items", {
        params: { mdaId },
      });
      return res.data.data ?? [];
    },
    enabled: !!mdaId,
    staleTime: 5 * 60 * 1000,
  });
}
