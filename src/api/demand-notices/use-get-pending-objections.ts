import { keepPreviousData, useQuery } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import QueryKeys from "@/api/query-keys";
import { Objection, SpringPage } from "./types";

/** Objections waiting for a decision, oldest first. */
export default function useGetPendingObjections(params: {
  page: number;
  size: number;
}) {
  return useQuery<SpringPage<Objection>>({
    queryKey: [QueryKeys.GET_PENDING_OBJECTIONS, params],
    queryFn: async () => {
      const res = await AuthHTTP.get("/api/demand-notices/objections/pending", {
        params,
      });
      return res.data.data;
    },
    placeholderData: keepPreviousData,
  });
}
