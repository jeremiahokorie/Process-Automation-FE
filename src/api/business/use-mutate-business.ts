import { useMutation } from "@tanstack/react-query";
import { RequestMethod } from "@/types/enum";
import AuthHTTP from "@/lib/http-client";

interface IProps {
  requestPayload: any;
  //   id?: number;
  requestMethod: RequestMethod;
}

const url = `/commerce/registration`;

export default function useMutateBusiness() {
  return useMutation({
    mutationFn: async ({ requestPayload, requestMethod }: IProps) => {
      try {
        let res: any;
        if (requestMethod === RequestMethod.POST) {
          res = await AuthHTTP.post(url, requestPayload);
        }
        // if (requestMethod === RequestMethod.PUT) {
        //   res = await AuthHTTP.put(`${url}/${id}`, requestPayload);
        // }
        return res;
      } catch (error) {
        return Promise.reject(error);
      }
    },
  });
}
