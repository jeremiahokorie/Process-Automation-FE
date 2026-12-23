import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import { DemandNotice } from "./types";

interface IProps {
  id: number;
  /** After `/api/demand-notices/{id}/`, e.g. "issue" or "adjustments/7/approve". */
  path: string;
  body?: unknown;
}

/**
 * Every staff step on a notice: submit, issue, record service, revise, request
 * or decide a reduction, record or decide an objection, and enforcement. Each
 * returns the notice as it now is (a revision returns the new draft).
 */
export default function useDemandNoticeAction() {
  return useMutation({
    mutationFn: async ({ id, path, body }: IProps): Promise<DemandNotice> => {
      const res = await AuthHTTP.post(
        `/api/demand-notices/${id}/${path}`,
        body ?? {},
      );
      return res.data.data;
    },
  });
}
