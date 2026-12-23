import { useQuery } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import QueryKeys from "@/api/query-keys";
import { HistoryEntry } from "./types";

/** The notice's audit trail, newest first. This is the legal record. */
export default function useGetDemandNoticeHistory(id?: number) {
  return useQuery<HistoryEntry[]>({
    queryKey: [QueryKeys.GET_DEMAND_NOTICE_HISTORY, String(id)],
    queryFn: async () => {
      const res = await AuthHTTP.get(`/api/demand-notices/${id}/history`);
      return res.data.data ?? [];
    },
    enabled: !!id,
  });
}
