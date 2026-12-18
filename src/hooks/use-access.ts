import { useMemo } from "react";
import { can, isSuperAdmin } from "@/lib/access";
import { canOpen } from "@/routes/access";
import useAuthStore from "@/stores/user-store";

/** What the signed-in user may do. Ask for a permission, not for a role name. */
export default function useAccess() {
  const roles = useAuthStore((state) => state.roles);
  const permissions = useAuthStore((state) => state.permissions);
  return useMemo(() => {
    const access = { roles, permissions };
    return {
      access,
      /** For what no permission covers: final approval, and changing users and roles. */
      isSuperAdmin: isSuperAdmin(access),
      can: (...wanted: string[]) => can(access, ...wanted),
      canOpen: (pathname: string) => canOpen(access, pathname),
    };
  }, [roles, permissions]);
}
