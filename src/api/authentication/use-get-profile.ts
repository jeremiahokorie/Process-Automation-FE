import { useQuery } from "@tanstack/react-query";
import QueryKeys from "@/api/query-keys";
import { User } from "@/api/users/types";
import AuthHTTP from "@/lib/http-client";

/** The signed-in user's own profile. */
export default function useGetProfile() {
  return useQuery<User>({
    queryKey: [QueryKeys.GET_PROFILE],
    queryFn: async () => {
      const res = await AuthHTTP.get("/auth/me");
      return res.data.data;
    },
  });
}
