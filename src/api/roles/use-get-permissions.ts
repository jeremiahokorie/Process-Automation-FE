import { useQuery } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import QueryKeys from "@/api/query-keys";
import { Permission } from "./types";

const url = `/auth/access/permissions`;

/** Super admins only; the API refuses everyone else. */
export default function useGetPermissions() {
  return useQuery<Permission[]>({
    queryKey: [QueryKeys.GET_PERMISSIONS],
    queryFn: async () => {
      const res = await AuthHTTP.get(url);
      return res.data.data;
    },
  });
}
