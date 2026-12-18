import { useQuery } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import { VerificationResponse } from "@/types/verification";

export const useVerifyAbsin = (abiaIdNumber: string) => {
  return useQuery({
    queryKey: ["verify-absin", abiaIdNumber],
    queryFn: async () => {
      const res = await AuthHTTP.get<VerificationResponse>(`/abia-id/verify/${abiaIdNumber}`);
      return res.data;
    },
    enabled: !!abiaIdNumber,
    retry: false,
  });
};
