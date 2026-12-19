import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import { BrandingImageKind, BrandingSettings } from "./types";
import { unwrap } from "./unwrap";

interface IProps {
  kind: BrandingImageKind;
  file: File;
}

/** Replaces the logo or favicon. */
export default function useUploadBrandingImage() {
  return useMutation({
    mutationFn: ({ kind, file }: IProps) => {
      const formData = new FormData();
      formData.append("file", file);
      return AuthHTTP.post(`/api/settings/branding/${kind}`, formData).then(
        (res) => unwrap<BrandingSettings>(res.data),
      );
    },
  });
}
