import { useMutation } from "@tanstack/react-query";
import { RequestMethod } from "@/types/enum";
import AuthHTTP from "@/lib/http-client";

interface IProps {
  requestPayload: any;
  //   id?: number;
  requestMethod: RequestMethod;
}

const url = `/environment/apply-permit`;

export default function useMutateApplyPermit() {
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
