import { useQuery } from "@tanstack/react-query";
import QueryKeys from "@/api/query-keys";
import AuthHTTP from "@/lib/http-client";

export interface UserSummary {
  id: number;
  firstName?: string;
  lastName?: string;
  email?: string;
}

const url = `/auth/users`;

export default function useGetAllUsers(enabled = true) {
  return useQuery<UserSummary[]>({
    queryKey: [QueryKeys.GET_ALL_USERS],
    queryFn: async () => {
      const res = await AuthHTTP.get(url);
      return res?.data?.data ?? [];
    },
    enabled,
    retry: false,
    staleTime: 1000 * 60 * 5,
  });
}
