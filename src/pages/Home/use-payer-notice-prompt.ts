import { useMemo, useState } from "react";
import useGetMyDemandNotices from "@/api/demand-notices/use-get-my-demand-notices";
import { noticePromptKey, payableNotices } from "@/lib/demand-notices";
import useUserStore from "@/stores/user-store";

const SEEN_KEY = "demand-notice-prompt";

/**
 * The signed-in user's notices that are still owed. The pop-up opens once per
 * sign-in, and again when a new notice is issued to them.
 */
export default function usePayerNoticePrompt() {
  const token = useUserStore((state) => state.token);
  const { data, isFetched } = useGetMyDemandNotices({ page: 0, size: 50 });
  const notices = useMemo(() => payableNotices(data?.content ?? []), [data]);
  const key = noticePromptKey(
    token,
    notices.map((n) => n.noticeNumber ?? ""),
  );
  // Worked out during render, so the services pop-up never flashes first.
  const [closedKey, setClosedKey] = useState<string | null>(null);
  const open =
    notices.length > 0 &&
    closedKey !== key &&
    sessionStorage.getItem(SEEN_KEY) !== key;

  const close = () => {
    sessionStorage.setItem(SEEN_KEY, key);
    setClosedKey(key);
  };

  return { notices, open, close, ready: isFetched };
}
