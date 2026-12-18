import { useQuery } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import QueryKeys from "@/api/query-keys";
import { UsersPage } from "./types";

const url = `/auth/paginated/users`;

interface IParameters {
  /** Starts at 0, like the table; this endpoint counts from 1. */
  page: number;
  size: number;
}

export default function useGetUsers({ page, size }: IParameters) {
  return useQuery<UsersPage>({
    queryKey: [QueryKeys.GET_USERS, page, size],
    queryFn: async () => {
      const res = await AuthHTTP.get(`${url}/${page + 1}/${size}`);
      return res.data.data;
    },
  });
}
