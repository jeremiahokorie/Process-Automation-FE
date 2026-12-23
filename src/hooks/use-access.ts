import { useMemo } from "react";
import {
  can,
  canManageAccount,
  canManageRole,
  isGlobalAdmin,
  isSuperAdmin,
} from "@/lib/access";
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
      /** For what no permission covers: final approval, fees, and changing users. True for global admins too. */
      isSuperAdmin: isSuperAdmin(access),
      /** Roles and permissions, system settings, and the top admin accounts. */
      isGlobalAdmin: isGlobalAdmin(access),
      can: (...wanted: string[]) => can(access, ...wanted),
      canOpen: (pathname: string) => canOpen(access, pathname),
      canManageRole: (roleValue: string) => canManageRole(access, roleValue),
      canManageAccount: (
        target: { roles?: string[] | null },
        isOwnAccount: boolean,
      ) => canManageAccount(access, target, isOwnAccount),
    };
  }, [roles, permissions]);
}
