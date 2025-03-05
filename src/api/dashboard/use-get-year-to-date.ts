import { useQuery } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import QueryKeys from "../query-keys";

interface IParameters {
  [key: string]: any;
}

const url = `api/operations/GetYearToDatePDR`;

export default function useGetMerchantYearToDateDPR(
  requestParams: IParameters = {}
) {
  return useQuery({
    queryKey: [QueryKeys.GET_YEAR_TO_DATE_DPR, requestParams],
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
