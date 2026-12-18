import { useQuery } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import QueryKeys from "@/api/query-keys";
import { PermitHistoryEntry, PermitRecord } from "./types";

/** One permit with what has been done to it, newest first. */
export default function useGetPermitHistory(trackingReference?: string) {
  return useQuery<PermitRecord & { history: PermitHistoryEntry[] }>({
    queryKey: [QueryKeys.GET_PERMIT_HISTORY, trackingReference],
    queryFn: async () => {
      const res = await AuthHTTP.get(
        `/api/permits/${encodeURIComponent(trackingReference!)}`,
      );
      return res.data.data;
    },
    enabled: !!trackingReference,
  });
}
