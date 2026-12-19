import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import { BrandingImageKind, BrandingSettings } from "./types";
import { unwrap } from "./unwrap";

/** Removes an uploaded logo or favicon, so the portal's default shows again. */
export default function useRemoveBrandingImage() {
  return useMutation({
    mutationFn: (kind: BrandingImageKind) =>
      AuthHTTP.delete(`/api/settings/branding/${kind}`).then((res) =>
        unwrap<BrandingSettings>(res.data),
      ),
  });
}
