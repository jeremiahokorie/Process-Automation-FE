import { ReviewStatusOptions } from "@/lib/constants";

/** Rejecting these needs its own permission; the API names the service in capitals. */
const getRejectPermission = (sourceService = "") => {
  if (sourceService.includes("BUSINESS")) return "BUS_REG_A";
  if (sourceService.includes("APPLICATION PERMIT")) return "ENV_A";
  return undefined;
};

/** The statuses this officer may choose for an application. */
export function getReviewOptions(
  sourceService: string | undefined,
  can: (permission: string) => boolean,
) {
  const permission = getRejectPermission(sourceService);
  return permission && !can(permission)
    ? ReviewStatusOptions.filter(({ value }) => value !== "REJECTED")
    : ReviewStatusOptions;
}
