/** The signed-in user's role values and permission values, as in `GET /auth/me`. */
export interface Access {
  roles: string[];
  permissions: string[];
}

/** Above the super admin: also manages roles, permissions and system settings. */
export const isGlobalAdmin = ({ roles }: Access) =>
  roles.includes("GLOBALADMIN");

/** A global admin can do everything a super admin can, even without SUPERADMIN in their roles. */
export const isSuperAdmin = (access: Access) =>
  isGlobalAdmin(access) || access.roles.includes("SUPERADMIN");

/** True when the user holds any one of these permissions. Super admins hold them all. */
export const can = (access: Access, ...wanted: string[]) =>
  isSuperAdmin(access) ||
  wanted.some((permission) => access.permissions.includes(permission));

/** Only a global admin gives, removes or creates accounts with these. */
export const TOP_ROLES = ["GLOBALADMIN", "SUPERADMIN"];

export const isTopRole = (roleValue: string) => TOP_ROLES.includes(roleValue);

/** Whether this user may give or remove the role. Only hides things: the API decides. */
export const canManageRole = (access: Access, roleValue: string) =>
  isGlobalAdmin(access) || (isSuperAdmin(access) && !isTopRole(roleValue));

/**
 * Whether this user may edit or delete the account. Anyone may edit their own
 * profile; only a global admin changes a super admin's or global admin's account.
 */
export const canManageAccount = (
  access: Access,
  target: { roles?: string[] | null },
  isOwnAccount: boolean,
) =>
  isOwnAccount ||
  isGlobalAdmin(access) ||
  (isSuperAdmin(access) && !(target.roles ?? []).some(isTopRole));

const ROLE_LABELS: Record<string, string> = {
  GLOBALADMIN: "Global Admin",
  SUPERADMIN: "Super Admin",
  SUPER_USER: "Super User",
  WARD_LEADER: "Ward Leader",
};

/**
 * The signed-in user's roles for display, highest first. A global admin who
 * also keeps SUPERADMIN shows as "Global Admin" only, since it includes it.
 */
export function roleLabels(roles: string[]): string[] {
  const shown = roles.includes("GLOBALADMIN")
    ? roles.filter((role) => role !== "SUPERADMIN")
    : roles;
  return [...new Set(shown)]
    .sort((a, b) => Number(isTopRole(b)) - Number(isTopRole(a)))
    .map(
      (role) =>
        ROLE_LABELS[role] ??
        role
          .toLowerCase()
          .split("_")
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
          .join(" "),
    );
}
