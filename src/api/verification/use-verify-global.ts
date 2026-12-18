import { useQuery } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import { VerificationApiResponse } from "./types";

export const useVerifyGlobal = (documentNumber: string) => {
  return useQuery({
    queryKey: ["verify-global", documentNumber],
    queryFn: async () => {
      if (!documentNumber) return null;
      const res = await AuthHTTP.get<VerificationApiResponse>(`/api/global/verify/${documentNumber}`);
      return res.data.data;
    },
    enabled: !!documentNumber,
  });
};
