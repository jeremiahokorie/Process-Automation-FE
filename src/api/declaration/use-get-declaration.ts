import { useQuery } from "@tanstack/react-query";
import QueryKeys from "@/api/query-keys";
import AuthHTTP from "@/lib/http-client";
import { Declaration } from "./types";

/**
 * The declaration text, loaded once and kept for the session. Every form asks
 * for it, so a form can keep submit disabled until it has loaded.
 */
export default function useGetDeclaration() {
  return useQuery<Declaration>({
    queryKey: [QueryKeys.GET_DECLARATION],
    queryFn: async () => {
      const res = await AuthHTTP.get("/api/declaration");
      return res.data.data;
    },
    staleTime: Infinity,
    gcTime: Infinity,
    retry: 1,
  });
}
