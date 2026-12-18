import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import { RequestMethod } from "@/types/enum";

type WardPayload = {
  name: string;
};

type Props = {
  wardId: string;
  requestMethod: RequestMethod;
  requestPayload?: WardPayload;
};

const useMutateWard = () => {
  return useMutation({
    mutationFn: async ({ wardId, requestMethod, requestPayload }: Props) => {
      if (requestMethod === RequestMethod.PUT) {
        return await AuthHTTP.put(`/wards/wards/${wardId}`, requestPayload);
      }

      if (requestMethod === RequestMethod.PATCH) {
        return await AuthHTTP.delete(`/wards/wards/${wardId}`);
      }

      return Promise.reject(new Error("Unsupported request method"));
    },
  });
};

export default useMutateWard;
