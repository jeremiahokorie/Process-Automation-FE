import { useQuery } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import QueryKeys from "@/api/query-keys";
import { Role } from "./types";

const url = `/auth/access/roles`;

/** Super admins only; the API refuses everyone else. */
export default function useGetRoles(enabled = true) {
  return useQuery<Role[]>({
    queryKey: [QueryKeys.GET_ROLES],
    queryFn: async () => {
      const res = await AuthHTTP.get(url);
      return res.data.data;
    },
    enabled,
  });
}
