import { useQuery } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import QueryKeys from "@/api/query-keys";
import { DemandNotice } from "./types";

/** One notice, with the actions the signed-in user may take on it. Staff only. */
export default function useGetDemandNotice(id?: number | string) {
  return useQuery<DemandNotice>({
    queryKey: [QueryKeys.GET_DEMAND_NOTICE, String(id)],
    queryFn: async () => {
      const res = await AuthHTTP.get(
        `/api/demand-notices/${encodeURIComponent(String(id))}`,
      );
      return res.data.data;
    },
    enabled: !!id,
  });
}
