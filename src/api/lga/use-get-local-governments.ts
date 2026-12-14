import { useQuery } from "@tanstack/react-query";
import { HTTP } from "@/lib/http-client";

const useGetLocalGovernments = () => {
  return useQuery({
    queryKey: ["GET_LOCAL_GOVERNMENTS"],
    queryFn: async () => {
      const res = await HTTP.get("/local-governments");
      return res?.data?.data ?? [];
    },
  });
};

export default useGetLocalGovernments;
