import useFileAction from "@/hooks/use-file-action";
import { downloadFile, openFile } from "@/lib/download-utils";

const permitUrl = (trackingReference: string) =>
  `/api/tracking/${encodeURIComponent(trackingReference)}/permit`;

/** Opens or saves an application's permit PDF, whatever the application type. */
export default function useViewPermit() {
  const { runFileAction, pendingKey } = useFileAction();

  const viewPermit = (trackingReference: string) =>
    runFileAction(
      trackingReference,
      () =>
        openFile(permitUrl(trackingReference), {
          fileName: `${trackingReference}.pdf`,
        }),
      "Could not open the permit.",
    );

  const downloadPermit = (trackingReference: string) =>
    runFileAction(
      trackingReference,
      () =>
        downloadFile(permitUrl(trackingReference), {
          fileName: `${trackingReference}.pdf`,
        }),
      "Could not download the permit.",
    );

  return { viewPermit, downloadPermit, loadingReference: pendingKey };
}
