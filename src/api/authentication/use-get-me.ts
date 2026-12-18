import { useQuery } from "@tanstack/react-query";
import QueryKeys from "@/api/query-keys";
import { refreshAccess } from "@/lib/http-client";
import useAuthStore from "@/stores/user-store";

/**
 * Loads the user's current roles and permissions into the auth store. The ones
 * in the token stay as they were at sign-in, even after an admin changes them.
 */
export default function useGetMe() {
  const token = useAuthStore((state) => state.token);
  return useQuery({
    queryKey: [QueryKeys.GET_ME, token],
    queryFn: async () => {
      await refreshAccess();
      return true;
    },
    enabled: !!token,
    retry: false,
  });
}
