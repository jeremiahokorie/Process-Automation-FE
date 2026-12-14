import { useMemo } from "react";
import { getTokenRoles } from "@/lib/auth-token";
import useAuthStore from "@/stores/user-store";

/** Every role in the signed-in user's token (the store's `role` is only the first). */
export default function useUserRoles() {
  const token = useAuthStore((state) => state.token);
  return useMemo(() => {
    const roles = getTokenRoles(token);
    const isSuperAdmin = roles.includes("SUPERADMIN");
    return {
      isSuperAdmin,
      canManageFees: isSuperAdmin || roles.includes("ADMIN"),
    };
  }, [token]);
}
