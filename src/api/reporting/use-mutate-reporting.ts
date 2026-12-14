// Updated useMutateReporting hook to handle binary data
import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";

interface IProps {
  params: any;
  responseType?: "json" | "blob";
}

const url = `/reporting/spool`;

export default function useMutateReporting() {
  return useMutation({
    mutationFn: async ({
      params,
      responseType = "json",
    }: IProps) => {
      try {
        const res = await AuthHTTP.get(url, {
          params,
          responseType: responseType === "blob" ? "blob" : "json",
        });
        return res;
      } catch (error) {
        return Promise.reject(error);
      }
    },
  });
}
