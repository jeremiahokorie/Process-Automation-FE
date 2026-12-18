import { ReactNode } from "react";
import { useLocation } from "react-router-dom";
import useGetMe from "@/api/authentication/use-get-me";
import useAccess from "@/hooks/use-access";
import NoAccessPage from "@/pages/errors/no-access";

/** Shows a page only to those who may open it; the rules are in `access.ts`. */
export default function AccessGuard({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const { canOpen } = useAccess();
  const { isPending } = useGetMe();

  if (canOpen(pathname)) return children;
  // The token may be out of date, so wait for the API before refusing.
  if (isPending) {
    return <p className="p-6 text-slate-500">Checking your access...</p>;
  }
  return <NoAccessPage />;
}
