import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import { RequestMethod } from "@/types/enum";

interface IProps {
  requestPayload: any;
  requestMethod: RequestMethod;
  id?: string | number;
}

const url = "/auth/access/roles";

export default function useMutateRole() {
  return useMutation({
    mutationFn: async ({ requestPayload, requestMethod, id }: IProps) => {
      try {
        if (requestMethod === RequestMethod.POST) {
          return await AuthHTTP.post(url, requestPayload);
        }

        if (requestMethod === RequestMethod.PUT && id) {
          // Not under /roles, unlike creating one.
          return await AuthHTTP.put(`/auth/access/${id}`, requestPayload);
        }

        return Promise.reject(new Error("Invalid role mutation request"));
      } catch (error) {
        return Promise.reject(error);
      }
    },
  });
}
