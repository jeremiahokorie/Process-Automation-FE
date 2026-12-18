import { useQuery } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import { VerificationResponse } from "@/types/verification";

export const useVerifyGlobal = (documentNumber: string) => {
  return useQuery({
    queryKey: ["verify-global", documentNumber],
    queryFn: async () => {
      const res = await AuthHTTP.get<VerificationResponse>(`/api/global/verify/${documentNumber}`);
      return res.data;
    },
    enabled: !!documentNumber,
    retry: false,
  });
};
