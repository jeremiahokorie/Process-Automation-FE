import { Permission, Role } from "@/api/roles/types";
import { isTopRole } from "@/lib/access";

const byName = (a: Permission, b: Permission) =>
  (a.name ?? "").localeCompare(b.name ?? "");

/** The role's permissions, by name. Top roles have every permission. */
export const permissionsOf = (role: Role, permissions: Permission[]) =>
  // Copied before sorting: `permissions` is the cached API response.
  (isTopRole(role.value)
    ? [...permissions]
    : permissions.filter(({ id }) => role.permissionIds?.includes(id))
  ).sort(byName);

/** Permissions the role does not have yet, by name. */
export const missingFrom = (role: Role, permissions: Permission[]) =>
  isTopRole(role.value)
    ? []
    : permissions
        .filter(({ id }) => !role.permissionIds?.includes(id))
        .sort(byName);

/** The roles that hold a permission, top roles included. */
export const rolesWith = (permissionId: number, roles: Role[]) =>
  roles.filter(
    (role) =>
      isTopRole(role.value) || !!role.permissionIds?.includes(permissionId),
  );

export interface UserPermission {
  /** The user's roles that already give them the permission. */
  grantedBy: Role[];
  /**
   * Roles that would give it to them, which they do not hold yet. Top roles
   * are left out: they give everything, so they are assigned on Manage Users.
   */
  canBeGrantedBy: Role[];
}

/**
 * A user's permissions come only from their roles, so this says which of
 * their roles give them a permission, and which roles could.
 */
export function userPermission(
  userRoles: string[],
  permissionId: number,
  roles: Role[],
): UserPermission {
  const held = new Set(userRoles.map((value) => value.toUpperCase()));
  const holding = rolesWith(permissionId, roles);
  return {
    grantedBy: holding.filter(({ value }) => held.has(value?.toUpperCase())),
    canBeGrantedBy: holding.filter(
      ({ value }) => !held.has(value?.toUpperCase()) && !isTopRole(value),
    ),
  };
}
