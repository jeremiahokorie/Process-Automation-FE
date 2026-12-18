import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import { PermitAction, PermitRecord } from "./types";

interface IProps {
  trackingReference: string;
  action: PermitAction;
  reason: string;
}

const STATUS_FOR: Partial<Record<PermitAction, string>> = {
  SUSPEND: "SUSPENDED",
  REINSTATE: "ACTIVE",
  REVOKE: "REVOKED",
};

/** Flags a permit, dismisses its flags, or changes its status. */
export default function usePermitAction() {
  return useMutation({
    mutationFn: async ({
      trackingReference,
      action,
      reason,
    }: IProps): Promise<PermitRecord> => {
      const base = `/api/permits/${encodeURIComponent(trackingReference)}`;
      const res =
        action === "FLAG"
          ? await AuthHTTP.post(`${base}/flags`, { reason })
          : action === "DISMISS_FLAGS"
            ? await AuthHTTP.post(`${base}/flags/dismiss`, { reason })
            : await AuthHTTP.put(`${base}/status`, {
                status: STATUS_FOR[action],
                reason,
              });
      return res.data.data;
    },
  });
}
