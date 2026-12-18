/** The signed-in user's role values and permission values, as in `GET /auth/me`. */
export interface Access {
  roles: string[];
  permissions: string[];
}

export const isSuperAdmin = ({ roles }: Access) => roles.includes("SUPERADMIN");

/** True when the user holds any one of these permissions. Super admins hold them all. */
export const can = (access: Access, ...wanted: string[]) =>
  isSuperAdmin(access) ||
  wanted.some((permission) => access.permissions.includes(permission));
