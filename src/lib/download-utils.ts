import AuthHTTP from "@/lib/http-client";

// A new tab needs time to load the file before its URL goes away.
const REVOKE_DELAY = 60 * 1000;

type Params = Record<string, string | undefined>;

interface DownloadOptions {
  params?: Params;
  /** Always save under this name. */
  fileName?: string;
  /** Used only when the API sends no readable file name. */
  fallbackName?: string;
}

/** The name in a Content-Disposition header; `filename*` wins, as browsers do. */
export function getHeaderFileName(header?: string | null): string | undefined {
  if (!header) return undefined;
  const encoded = /filename\*\s*=\s*[\w-]+'[^']*'([^;]+)/i.exec(header)?.[1];
  if (encoded) {
    try {
      return decodeURIComponent(encoded.trim());
    } catch {
      // Badly encoded: use the plain name.
    }
  }
  const plain = /filename\s*=\s*(?:"([^"]*)"|([^;]+))/i.exec(header);
  return (plain?.[1] ?? plain?.[2])?.trim() || undefined;
}

/** Fetched as a blob because the API needs the auth header, which a link cannot send. */
async function fetchFile(url: string, params?: Params) {
  const res = await AuthHTTP.get<Blob>(url, { params, responseType: "blob" });
  return {
    blob: res.data,
    headerName: getHeaderFileName(res.headers["content-disposition"]),
  };
}

function saveBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), REVOKE_DELAY);
}

/**
 * Opens a PDF or an image from the API in a new tab, to view or print. Call it directly from
 * a click handler: browsers block tabs that open after a wait. Rejects with the
 * request's error; show it with `getBlobErrorMessage`.
 */
export async function openFile(
  url: string,
  { params, fileName, fallbackName }: DownloadOptions = {},
) {
  const tab = window.open("", "_blank");
  try {
    const { blob, headerName } = await fetchFile(url, params);
    // An uploaded photo stays an image; anything else is shown as a PDF.
    const file = blob.type.startsWith("image/")
      ? blob
      : new Blob([blob], { type: "application/pdf" });
    if (!tab) {
      // The browser blocked the tab, so save the file instead.
      saveBlob(file, fileName ?? headerName ?? fallbackName ?? "document.pdf");
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    if (!tab.closed) tab.location.href = objectUrl;
    setTimeout(() => URL.revokeObjectURL(objectUrl), REVOKE_DELAY);
  } catch (error) {
    tab?.close();
    throw error;
  }
}

/** Saves a file from the API. Rejects like `openFile`, and then saves nothing. */
export async function downloadFile(
  url: string,
  { params, fileName, fallbackName }: DownloadOptions = {},
) {
  const { blob, headerName } = await fetchFile(url, params);
  saveBlob(blob, fileName ?? headerName ?? fallbackName ?? "download");
}
