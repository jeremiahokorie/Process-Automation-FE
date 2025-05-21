import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";

interface IProps {
  requestPayload: any;
  businessNumber?: string;
}

export default function useApproveBusiness() {
  return useMutation({
    mutationFn: async ({ requestPayload, businessNumber }: IProps) => {
      try {
        const res = await AuthHTTP.put(
          `/commerce/${businessNumber}/approve`,
          requestPayload
        );
        return res;
      } catch (error) {
        return Promise.reject(error);
      }
    },
  });
}
