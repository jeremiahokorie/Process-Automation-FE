import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import { BrandingPayload, BrandingSettings } from "./types";
import { unwrap } from "./unwrap";

export default function useUpdateBranding() {
  return useMutation({
    mutationFn: (payload: BrandingPayload) =>
      AuthHTTP.put("/api/settings/branding", payload).then((res) =>
        unwrap<BrandingSettings>(res.data),
      ),
  });
}
