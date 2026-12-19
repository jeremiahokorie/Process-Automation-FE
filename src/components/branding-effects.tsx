import { useEffect } from "react";
import useBranding from "@/hooks/use-branding";

/** Keeps the browser tab's title and icon in step with the branding settings. */
export default function BrandingEffects() {
  const { appName, faviconUrl } = useBranding();

  useEffect(() => {
    document.title = appName;
  }, [appName]);

  useEffect(() => {
    let link = document.querySelector<HTMLLinkElement>("link[rel='icon']");
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }
    link.removeAttribute("type");
    link.href = faviconUrl;
  }, [faviconUrl]);

  return null;
}
