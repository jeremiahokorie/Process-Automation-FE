import { useMutation, useQueryClient } from "@tanstack/react-query";
import { RequestMethod } from "@/types/enum";
import AuthHTTP from "@/lib/http-client";
import QueryKeys from "@/api/query-keys";

interface IProps {
  formData: any;
  //   id?: number;
  requestMethod: RequestMethod;
}
// http://localhost:5173/api/business/register
const url = `/business/register`;

export default function useMutateBusiness() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ formData, requestMethod }: IProps) => {
      try {
        let res: any;
        if (requestMethod === RequestMethod.POST) {
          res = await AuthHTTP.post(url, formData);
        }
        // if (requestMethod === RequestMethod.PUT) {
        //   res = await AuthHTTP.put(`${url}/${id}`, requestPayload);
        // }
        return res;
      } catch (error) {
        return Promise.reject(error);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.GET_BUSINESS] });
    },
  });
}
