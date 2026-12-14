import { useMutation } from "@tanstack/react-query";
import { RequestMethod } from "@/types/enum";
import AuthHTTP from "@/lib/http-client";

interface IProps {
  formData: any;
  requestMethod: RequestMethod;
}

const url = `/api/land/submit-customary`;

export default function useMutateCustomary() {
  return useMutation({
    mutationFn: async ({ formData, requestMethod }: IProps) => {
      try {
        let res: any;
        if (requestMethod === RequestMethod.POST) {
          res = await AuthHTTP.post(url, formData);
        }
        return res;
      } catch (error) {
        return Promise.reject(error);
      }
    },
  });
}
