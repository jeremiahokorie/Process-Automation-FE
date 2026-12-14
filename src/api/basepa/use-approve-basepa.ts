import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";

interface IProps {
  requestPayload: any;
  id?: string;
}

export default function useApproveBasepa() {
  return useMutation({
    mutationFn: async ({ requestPayload, id }: IProps) => {
      try {
        const res = await AuthHTTP.put(
          `/api/environment/${id}/approve`,
          requestPayload
        );
        return res;
      } catch (error) {
        return Promise.reject(error);
      }
    },
  });
}
