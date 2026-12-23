import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import { myNoticeUrl } from "./use-get-my-demand-notice";
import { Objection } from "./types";

/** The payer objects to their notice, within the objection period. */
export default function useObjectDemandNotice() {
  return useMutation({
    mutationFn: async ({
      noticeNumber,
      grounds,
    }: {
      noticeNumber: string;
      grounds: string;
    }): Promise<Objection> => {
      const res = await AuthHTTP.post(
        `${myNoticeUrl(noticeNumber)}/objections`,
        { grounds },
      );
      return res.data.data;
    },
  });
}
