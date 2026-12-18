import { useMutation } from "@tanstack/react-query";
import { RequestMethod } from "@/types/enum";
import AuthHTTP from "@/lib/http-client";

interface IProps {
  formData: any;
  requestMethod: RequestMethod;
}

const url = `/api/lands/certificate-of-occupancy/upload`;

export default function useMutateOccupancy() {
  return useMutation({
    mutationFn: async ({ formData, requestMethod }: IProps) => {
      try {
        let res: any;
        if (requestMethod === RequestMethod.POST) {
          res = await AuthHTTP.post(url, formData);
        }
        return res?.data;
      } catch (error) {
        return Promise.reject(error);
      }
    },
  });
}
