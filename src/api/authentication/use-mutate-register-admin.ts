import { useMutation } from "@tanstack/react-query";
import { RequestMethod } from "@/types/enum";
import AuthHTTP from "@/lib/http-client";

interface IProps {
  requestPayload: any;
  requestMethod: RequestMethod;
}

const url = `/auth/register/admin`;

export default function useMutateRegisterByAmdin() {
  return useMutation({
    mutationFn: async ({ requestPayload, requestMethod }: IProps) => {
      try {
        let res: any;
        if (requestMethod === RequestMethod.POST) {
          res = await AuthHTTP.post(url, requestPayload);
        }
        return res;
      } catch (error) {
        return Promise.reject(error);
      }
    },
  });
}
