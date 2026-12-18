import { useQuery } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import QueryKeys from "@/api/query-keys";
import { BusinessCategory } from "./types";

/**
 * Business categories, by name. Without `includeInactive` only the active ones
 * the registration form offers; with it every category, which only users who
 * may configure the portal (`SYS_CFG`) can ask for.
 */
export default function useGetBusinessCategories(
  includeInactive = false,
  enabled = true,
) {
  return useQuery({
    enabled,
    queryKey: [QueryKeys.GET_BUSINESS_CATEGORIES, includeInactive],
    queryFn: async (): Promise<BusinessCategory[]> => {
      const res = await AuthHTTP.get("/business/categories", {
        params: includeInactive ? { includeInactive: true } : undefined,
      });
      return res?.data?.data ?? [];
    },
  });
}
