import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";

/** Fetches the permit PDF. It needs the auth header, so a plain link cannot open it. */
export default function useGetPermit() {
  return useMutation({
    mutationFn: async (trackingReference: string) => {
      const res = await AuthHTTP.get(
        `/api/tracking/${encodeURIComponent(trackingReference)}/permit`,
        { responseType: "blob" },
      );
      return new Blob([res.data], { type: "application/pdf" });
    },
  });
}
