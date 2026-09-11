import { useQuery } from "@tanstack/react-query";
import QueryKeys from "@/api/query-keys";
import AuthHTTP from "@/lib/http-client";

export interface WardOption {
  id: string;
  name: string;
  [key: string]: any;
}

const url = "/wards";

interface WardsApiResponse {
  data?: WardOption[];
  content?: WardOption[];
}

export default function useGetWards() {
  return useQuery({
    queryKey: [QueryKeys.GET_WARDS],
    queryFn: async (): Promise<WardOption[]> => {
      try {
        const res = await AuthHTTP.get<WardsApiResponse | WardOption[]>(url);
        const payload = res?.data;

        if (Array.isArray(payload)) return payload;
        if (Array.isArray(payload?.data)) return payload.data;
        if (Array.isArray(payload?.content)) return payload.content;

        return [];
      } catch (error) {
        return Promise.reject(error);
      }
    },
  });
}
