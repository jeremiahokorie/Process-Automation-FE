import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import { InspectionStatusPayload } from "./types";

interface IProps {
  requestPayload: InspectionStatusPayload;
  id?: number;
}

export default function useMutateInspection() {
  return useMutation({
    mutationFn: async ({ requestPayload, id }: IProps) => {
      try {
        const res = await AuthHTTP.put(
          `/inspection/${id}/status`,
          requestPayload,
        );
        return res;
      } catch (error) {
        return Promise.reject(error);
      }
    },
  });
}
