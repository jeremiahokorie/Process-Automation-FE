import { keepPreviousData, useQuery } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import QueryKeys from "@/api/query-keys";
import { Adjustment, SpringPage } from "./types";

/** Waivers, concessions and cancellations waiting for a decision, oldest first. */
export default function useGetPendingAdjustments(params: {
  page: number;
  size: number;
}) {
  return useQuery<SpringPage<Adjustment>>({
    queryKey: [QueryKeys.GET_PENDING_ADJUSTMENTS, params],
    queryFn: async () => {
      const res = await AuthHTTP.get(
        "/api/demand-notices/adjustments/pending",
        { params },
      );
      return res.data.data;
    },
    placeholderData: keepPreviousData,
  });
}
