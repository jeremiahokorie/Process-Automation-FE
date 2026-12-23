import { Location } from "react-router-dom";

/**
 * Where to go after login. An applicant whose session expired while paying,
 * anyone opening a shared report, or a payer following a demand notice email
 * link, goes back to the same URL, query string
 * included; everyone else goes to the dashboard.
 */
export function getPostLoginPath(location: Location): string {
  const from = location.state?.from as Location | undefined;
  return from?.pathname?.startsWith("/payment/") ||
    from?.pathname?.startsWith("/my-demand-notices") ||
    from?.pathname === "/reports"
    ? `${from.pathname}${from.search}${from.hash}`
    : "/dashboard";
}
