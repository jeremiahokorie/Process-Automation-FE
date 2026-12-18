import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import QueryKeys from "@/api/query-keys";
import { Payment } from "./types";

const RECHECK_INTERVAL = 5 * 1000;
// The first check, then one every 5 seconds for about a minute while it is pending.
const CHECKS_PER_ROUND = 13;

const countChecks = (state?: {
  dataUpdateCount: number;
  errorUpdateCount: number;
}) => (state ? state.dataUpdateCount + state.errorUpdateCount : 0);

/**
 * Asks the API whether a payment went through, checking again every 5 seconds
 * while it is PENDING. `isUnconfirmed` is true once those checks run out;
 * `checkAgain` starts another round.
 */
export default function useVerifyPayment(reference: string | null) {
  const queryClient = useQueryClient();
  const queryKey = [QueryKeys.VERIFY_PAYMENT, reference];
  const [maxChecks, setMaxChecks] = useState(CHECKS_PER_ROUND);

  const { data, error, isFetching, refetch } = useQuery<Payment>({
    queryKey,
    queryFn: async () => {
      const res = await AuthHTTP.get(
        `/api/payment/verify/${encodeURIComponent(reference!)}`,
      );
      return res.data.data;
    },
    enabled: !!reference,
    retry: false,
    gcTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchInterval: ({ state }) =>
      state.data?.status === "PENDING" && countChecks(state) < maxChecks
        ? RECHECK_INTERVAL
        : false,
  });

  const checks = countChecks(queryClient.getQueryState(queryKey));

  const checkAgain = () => {
    setMaxChecks(checks + CHECKS_PER_ROUND);
    refetch();
  };

  return {
    payment: data,
    error: !data && !isFetching ? error : null,
    isUnconfirmed: data?.status === "PENDING" && checks >= maxChecks,
    checkAgain,
  };
}
