/** These see every ward in every local government. */
const ALL_WARDS_ROLES = ["GLOBALADMIN", "SUPERADMIN", "ADMIN"];
/** These see only the ward their account is linked to. */
const OWN_WARD_ROLES = ["REPRESENTATIVE", "WARD_LEADER"];

export type WardScope =
  | { kind: "all" }
  | { kind: "ward"; wardId: string }
  /** Limited to one ward, but the account has none. */
  | { kind: "unlinked" };

export function getWardScope(roles: string[], ownWardId: string): WardScope {
  if (roles.some((role) => ALL_WARDS_ROLES.includes(role))) {
    return { kind: "all" };
  }
  if (roles.some((role) => OWN_WARD_ROLES.includes(role))) {
    return ownWardId
      ? { kind: "ward", wardId: ownWardId }
      : { kind: "unlinked" };
  }
  return { kind: "all" };
}

/** The ward to ask the API for: always the user's own when they are limited to one. */
export const getWardFilter = (scope: WardScope, chosenWardId: string) =>
  scope.kind === "ward" ? scope.wardId : chosenWardId || undefined;
