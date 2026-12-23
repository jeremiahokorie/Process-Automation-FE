import { useQuery } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import QueryKeys from "@/api/query-keys";
import { DemandNotice } from "./types";

export const myNoticeUrl = (noticeNumber: string) =>
  `/api/demand-notices/mine/${encodeURIComponent(noticeNumber)}`;

/** One of the payer's notices; `actions` may hold PAY and OBJECT. */
export default function useGetMyDemandNotice(noticeNumber?: string) {
  return useQuery<DemandNotice>({
    queryKey: [QueryKeys.GET_MY_DEMAND_NOTICE, noticeNumber],
    queryFn: async () => {
      const res = await AuthHTTP.get(myNoticeUrl(noticeNumber!));
      return res.data.data;
    },
    enabled: !!noticeNumber,
  });
}
