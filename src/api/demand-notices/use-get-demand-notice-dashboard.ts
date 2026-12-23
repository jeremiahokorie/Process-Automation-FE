import { useQuery } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import QueryKeys from "@/api/query-keys";
import { NoticeDashboard } from "./types";

/** Counts by status, decisions waiting and totals per MDA. Staff only. */
export default function useGetDemandNoticeDashboard(enabled = true) {
  return useQuery<NoticeDashboard>({
    queryKey: [QueryKeys.GET_DEMAND_NOTICE_DASHBOARD],
    queryFn: async () => {
      const res = await AuthHTTP.get("/api/demand-notices/dashboard");
      return res.data.data;
    },
    enabled,
  });
}
