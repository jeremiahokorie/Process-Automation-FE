import { useQueryClient } from "@tanstack/react-query";
import QueryKeys from "@/api/query-keys";

/**
 * Reloads everything that shows an application's payment status: the tracking
 * pages and each service's own list. The verify check is left alone.
 */
export default function useRefreshPaymentStatus() {
  const queryClient = useQueryClient();
  return () =>
    queryClient.invalidateQueries({
      predicate: (query) => query.queryKey[0] !== QueryKeys.VERIFY_PAYMENT,
    });
}
