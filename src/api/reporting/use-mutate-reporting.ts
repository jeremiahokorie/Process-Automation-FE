// Updated useMutateReporting hook to handle binary data
import { useMutation } from "@tanstack/react-query";
import { RequestMethod } from "@/types/enum";
import AuthHTTP from "@/lib/http-client";

interface IProps {
  requestPayload: any;
  requestMethod: RequestMethod;
  responseType?: "json" | "blob";
}

const url = `/report/lands/generate-report`;

export default function useMutateReporting() {
  return useMutation({
    mutationFn: async ({
      requestPayload,
      requestMethod,
      responseType = "json",
    }: IProps) => {
      try {
        let res: any;
        if (requestMethod === RequestMethod.POST) {
          // Configure the request based on expected response type
          if (responseType === "blob") {
            res = await AuthHTTP.post(url, requestPayload, {
              responseType: "blob",
            });
          } else {
            res = await AuthHTTP.post(url, requestPayload);
          }
        }
        return res;
      } catch (error) {
        return Promise.reject(error);
      }
    },
  });
}
