import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";

interface IProps {
  requestPayload: any;
  id?: string;
}

export default function useApproveGroundRent() {
  return useMutation({
    mutationFn: async ({ requestPayload, id }: IProps) => {
      try {
        const res = await AuthHTTP.put(
          `/api/lands/ground-rent/${id}/approve`,
          requestPayload,
        );
        return res;
      } catch (error) {
        return Promise.reject(error);
      }
    },
  });
}
