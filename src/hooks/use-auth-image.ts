import { useEffect, useState } from "react";
import AuthHTTP from "@/lib/http-client";

/**
 * An image the API serves only with the auth header, as an object URL for
 * an `<img>`. Null while loading, when there is no URL, or when it failed.
 */
export default function useAuthImage(url: string | null | undefined) {
  const [src, setSrc] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setSrc(null);
    setFailed(false);
    if (!url) return;
    let objectUrl: string | null = null;
    let cancelled = false;
    AuthHTTP.get<Blob>(url, { responseType: "blob" })
      .then((res) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(res.data);
        setSrc(objectUrl);
      })
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [url]);

  return { src, failed };
}
