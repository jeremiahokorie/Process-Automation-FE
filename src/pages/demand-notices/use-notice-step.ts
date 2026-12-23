import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import type { DemandNotice } from "@/api/demand-notices/types";
import useDemandNoticeAction from "@/api/demand-notices/use-demand-notice-action";
import QueryKeys from "@/api/query-keys";
import { getErrorMessage } from "@/lib/api-error";

/** Reloads everything a step on a notice can change. */
export function useReloadNotices() {
  const queryClient = useQueryClient();
  return () =>
    [
      QueryKeys.GET_DEMAND_NOTICES,
      QueryKeys.GET_DEMAND_NOTICE,
      QueryKeys.GET_DEMAND_NOTICE_DASHBOARD,
      QueryKeys.GET_DEMAND_NOTICE_HISTORY,
      QueryKeys.GET_PENDING_ADJUSTMENTS,
      QueryKeys.GET_PENDING_OBJECTIONS,
    ].forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }));
}

/**
 * Runs one step on a notice and shows the notice the API returns: the page
 * never predicts the next status. Errors stay in `error` for the dialog.
 */
export default function useNoticeStep() {
  const queryClient = useQueryClient();
  const reload = useReloadNotices();
  const { mutate, isPending } = useDemandNoticeAction();
  const [error, setError] = useState("");

  const run = (
    id: number,
    path: string,
    body: unknown,
    {
      success,
      onDone,
    }: {
      success: string | ((notice: DemandNotice) => string);
      onDone?: (notice: DemandNotice) => void;
    },
  ) => {
    setError("");
    mutate(
      { id, path, body },
      {
        onSuccess: (notice) => {
          queryClient.setQueryData(
            [QueryKeys.GET_DEMAND_NOTICE, String(notice.id)],
            notice,
          );
          reload();
          toast.success(
            typeof success === "function" ? success(notice) : success,
          );
          onDone?.(notice);
        },
        onError: (err: any) => {
          setError(getErrorMessage(err));
          // Someone else may have changed the notice first: show it as it is.
          if (err?.response?.status === 409) reload();
        },
      },
    );
  };

  return { run, isPending, error, setError };
}
