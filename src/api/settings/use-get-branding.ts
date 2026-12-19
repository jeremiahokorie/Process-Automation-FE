import { useQuery } from "@tanstack/react-query";
import QueryKeys from "@/api/query-keys";
import { HTTP } from "@/lib/http-client";
import { readCachedBranding, writeCachedBranding } from "@/lib/branding";
import { BrandingSettings } from "./types";
import { unwrap } from "./unwrap";

/** Public: the login and landing pages need it before anyone signs in. */
export default function useGetBranding() {
  return useQuery({
    queryKey: [QueryKeys.GET_BRANDING],
    queryFn: async () => {
      const res = await HTTP.get("/api/settings/branding");
      const data = unwrap<BrandingSettings>(res.data);
      writeCachedBranding(data);
      return data;
    },
    placeholderData: readCachedBranding,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });
}
