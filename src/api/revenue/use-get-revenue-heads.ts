import { useQuery } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import { RevenueHeadResponse } from "./types";

const url = "/revenue/all";

export default function useGetRevenueHeads() {
  return useQuery<RevenueHeadResponse[]>({
    queryKey: ["GET_REVENUE_HEADS"],
    queryFn: async () => {
      try {
        const res = await AuthHTTP.get(url);
        return res?.data?.data ?? res?.data ?? [];
      } catch (error) {
        return Promise.reject(error);
      }
    },
  });
}
