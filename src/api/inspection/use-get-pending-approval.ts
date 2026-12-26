import { keepPreviousData, useQuery } from "@tanstack/react-query";
import QueryKeys from "@/api/query-keys";
import AuthHTTP from "@/lib/http-client";
import { InspectionPage, WaitingOn } from "./types";

interface Params {
  /** Zero-based. */
  page: number;
  /** 1 to 100. */
  size: number;
  /** Leave out for all. */
  waitingOn?: WaitingOn;
}

/**
 * Global admins: paid applications not yet decided, longest waiting first.
 * The API applies the rule and the order; do not filter or sort again.
 */
export default function useGetPendingApproval(params: Params, enabled = true) {
  return useQuery<InspectionPage>({
    queryKey: [QueryKeys.GET_PENDING_APPROVAL, params],
    queryFn: async () => {
      const res = await AuthHTTP.get("/inspection/pending-approval", {
        params,
      });
      return res.data.data;
    },
    placeholderData: keepPreviousData,
    enabled,
    retry: false,
  });
}
