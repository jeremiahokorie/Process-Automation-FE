import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import { RequestMethod } from "@/types/enum";

type LocalGovernmentPayload = {
  name: string;
  headquarters?: string;
};

type Props = {
  requestMethod: RequestMethod;
  requestPayload: LocalGovernmentPayload;
};

const useMutateLocalGovernment = () => {
  return useMutation({
    mutationFn: async ({ requestMethod, requestPayload }: Props) => {
      if (requestMethod === RequestMethod.POST) {
        return await AuthHTTP.post("/local-governments", requestPayload);
      }

      return Promise.reject(new Error("Unsupported request method"));
    },
  });
};

export default useMutateLocalGovernment;
