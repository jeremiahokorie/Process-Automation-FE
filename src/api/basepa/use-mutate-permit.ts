import { useMutation, useQueryClient } from "@tanstack/react-query";
import { RequestMethod } from "@/types/enum";
import AuthHTTP from "@/lib/http-client";
import QueryKeys from "@/api/query-keys";

interface IProps {
  requestPayload: any;
  //   id?: number;
  requestMethod: RequestMethod;
}

const url = `/api/environment/apply`;

export default function useMutateApplyPermit() {
  const queryClient = useQueryClient();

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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.GET_BASEPA] });
    },
  });
}
