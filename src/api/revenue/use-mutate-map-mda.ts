import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import { MapMdaRequest, MapMdaResponse } from "./types";

const url = "/revenue/map-mda";

export default function useMutateMapMda() {
  return useMutation({
    mutationFn: async (payload: MapMdaRequest) => {
      try {
        const res = await AuthHTTP.post(url, payload);
        return res;
      } catch (error) {
        return Promise.reject(error);
      }
    },
  });
}
