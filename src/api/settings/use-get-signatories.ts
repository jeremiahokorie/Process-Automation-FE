import { useQuery } from "@tanstack/react-query";
import QueryKeys from "@/api/query-keys";
import AuthHTTP from "@/lib/http-client";
import { Signatory } from "./types";
import { unwrap } from "./unwrap";

/**
 * Every deciding authority, with its signature. Global admins only. A server
 * without signatures answers 404, which is not retried.
 */
export default function useGetSignatories() {
  return useQuery<Signatory[]>({
    queryKey: [QueryKeys.GET_SIGNATORIES],
    queryFn: async () => {
      const res = await AuthHTTP.get("/api/settings/signatories");
      return unwrap<Signatory[]>(res.data) ?? [];
    },
    retry: false,
  });
}
