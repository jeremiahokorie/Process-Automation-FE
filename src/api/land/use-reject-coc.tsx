import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";

interface IProps {
  requestPayload: any;
  id?: string;
}

export default function useRejectCOC() {
  return useMutation({
    mutationFn: async ({ requestPayload, id }: IProps) => {
      try {
        const res = await AuthHTTP.put(
          `/api/lands/certificate-of-occupancy/${id}/reject`,
          requestPayload,
        );
        return res;
      } catch (error) {
        return Promise.reject(error);
      }
    },
  });
}
