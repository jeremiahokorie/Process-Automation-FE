import { useQuery } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import QueryKeys from "@/api/query-keys";
import { AbiaStateIdentificationRecord } from "./types";

const url = "/abia-id/my-applications";

export default function useGetMyAbiaIdApplications() {
  return useQuery<AbiaStateIdentificationRecord[]>({
    queryKey: [QueryKeys.GET_MY_ABIA_ID_APPLICATIONS],
    queryFn: async () => {
      try {
        const res = await AuthHTTP.get(url);
        return res?.data?.data ?? [];
      } catch (error) {
        return Promise.reject(error);
      }
    },
  });
}
