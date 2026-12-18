import { Location } from "react-router-dom";

/**
 * Where to go after login. An applicant whose session expired while paying, or
 * anyone opening a shared report, goes back to the same URL, query string
 * included; everyone else goes to the dashboard.
 */
export function getPostLoginPath(location: Location): string {
  const from = location.state?.from as Location | undefined;
  return from?.pathname?.startsWith("/payment/") ||
    from?.pathname === "/reports"
    ? `${from.pathname}${from.search}${from.hash}`
    : "/dashboard";
}
