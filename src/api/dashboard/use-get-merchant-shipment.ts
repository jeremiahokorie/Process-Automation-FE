import { useQuery } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import QueryKeys from "../query-keys";

interface IParameters {
  [key: string]: any;
}

const url = `api/operations/RecentMerchantShipmentStatus`;

export default function useGetMerchantShipmentStatus(requestParams: IParameters = {}) {
  return useQuery({
    queryKey: [QueryKeys.GET_SHIPMENT_STATUS, requestParams],
    queryFn: async () => {
      try {
        const res = await AuthHTTP.get(url, {
          params: {
            ...requestParams,
          },
        });
        return res?.data;
      } catch (error) {
        return Promise.reject(error);
      }
    },
  });
}
