import { useMemo } from "react";
import config from "@/@config";
import useGetBranding from "@/api/settings/use-get-branding";
import { resolveBranding } from "@/lib/branding";

/** The application name, tagline, logo and favicon to show, with defaults for anything not set. */
export default function useBranding() {
  const { data } = useGetBranding();
  return useMemo(() => resolveBranding(data, config.baseUrl ?? ""), [data]);
}
