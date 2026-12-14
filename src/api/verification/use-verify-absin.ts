import { useQuery } from "@tanstack/react-query";
import { HTTP } from "@/lib/http-client";
import { VerificationApiResponse } from "./types";

export const useVerifyAbsin = (abiaIdNumber: string) => {
  return useQuery({
    queryKey: ["verify-absin", abiaIdNumber],
    queryFn: async () => {
      if (!abiaIdNumber) return null;
      const res = await HTTP.get<VerificationApiResponse>(`/api/abia-id/verify/${abiaIdNumber}`);
      return res.data.data;
    },
    enabled: !!abiaIdNumber,
  });
};
