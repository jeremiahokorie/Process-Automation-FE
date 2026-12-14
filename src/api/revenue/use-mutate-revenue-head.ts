import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import { CreateRevenueHeadRequest, RevenueHeadResponse } from "./types";

const url = "/revenue/create";

export default function useMutateRevenueHead() {
  return useMutation({
    mutationFn: async (payload: CreateRevenueHeadRequest) => {
      try {
        const res = await AuthHTTP.post(url, payload);
        return res;
      } catch (error) {
        return Promise.reject(error);
      }
    },
  });
}
