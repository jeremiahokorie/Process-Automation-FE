/** Giving these roles asks again first. */
export const TOP_ROLE_CONFIRMATIONS: Record<
  string,
  { title: string; detail: string }
> = {
  GLOBALADMIN: {
    title: "global admin",
    detail:
      "This person will control roles, permissions and system settings, as well as everything a super admin can do.",
  },
  SUPERADMIN: {
    title: "super admin",
    detail:
      "This gives them full control of the portal's users, approvals and fees, but not roles, permissions or system settings.",
  },
};
