import { useQuery } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import QueryKeys from "../query-keys";

interface IParameters {
  requestPayload: any;
}

const url = `/api/operations/DeliveryFee`;

export default function useGetDeliveryFee({ requestPayload }: IParameters) {
  return useQuery({
    queryKey: [QueryKeys.GET_DELIVERY_TYPES, requestPayload],
    queryFn: async () => {
      try {
        const res = await AuthHTTP.get(url, requestPayload);
        return res?.data;
      } catch (error) {
        return Promise.reject(error);
      }
    },
  });
}
