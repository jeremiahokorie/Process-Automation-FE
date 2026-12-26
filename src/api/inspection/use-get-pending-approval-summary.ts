import { useQuery } from "@tanstack/react-query";
import QueryKeys from "@/api/query-keys";
import AuthHTTP from "@/lib/http-client";
import { PendingApprovalSummary } from "./types";

/** Global admins only: the counts for the Pending approvals tiles and badge. */
export default function useGetPendingApprovalSummary(enabled = true) {
  return useQuery<PendingApprovalSummary>({
    queryKey: [QueryKeys.GET_PENDING_APPROVAL_SUMMARY],
    queryFn: async () => {
      const res = await AuthHTTP.get("/inspection/pending-approval/summary");
      return res.data.data;
    },
    enabled,
    retry: false,
  });
}
