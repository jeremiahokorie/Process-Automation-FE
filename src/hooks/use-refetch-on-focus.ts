import { useEffect } from "react";

/**
 * TanStack Query refetches when the tab becomes visible again. This also covers
 * coming back from another window while the tab stayed visible.
 */
export default function useRefetchOnFocus(
  refetch: (options: { cancelRefetch: boolean }) => unknown,
  enabled = true,
) {
  useEffect(() => {
    if (!enabled) return undefined;
    const onFocus = () => refetch({ cancelRefetch: false });
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [refetch, enabled]);
}
