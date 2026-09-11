import { useQuery } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";

const useGetLocalGovernments = () => {
  return useQuery({
    queryKey: ["GET_LOCAL_GOVERNMENTS"],
    queryFn: async () => {
      const res = await AuthHTTP.get("/local-governments");
      return res?.data?.data ?? [];
    },
  });
};

export default useGetLocalGovernments;
