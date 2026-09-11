import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import { AbiaStateIdentificationApplyRequest } from "./types";

const url = "/abia-id/apply";

export default function useMutateApplyAbiaId() {
  return useMutation({
    mutationFn: async (payload: AbiaStateIdentificationApplyRequest) => {
      try {
        const res = await AuthHTTP.post(url, payload);
        return res;
      } catch (error) {
        return Promise.reject(error);
      }
    },
  });
}
