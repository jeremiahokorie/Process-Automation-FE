import { useQuery } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import QueryKeys from "@/api/query-keys";

const useGetLgaWards = (lgaId?: string) => {
  return useQuery({
    queryKey: [QueryKeys.GET_LGA_WARDS, lgaId],
    enabled: !!lgaId,
    queryFn: async () => {
      const res = await AuthHTTP.get(`/wards/local-governments/${lgaId}/wards`);
      return res?.data?.data ?? [];
    },
  });
};

export default useGetLgaWards;
