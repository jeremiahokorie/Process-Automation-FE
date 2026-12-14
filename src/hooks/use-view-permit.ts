import { toast } from "sonner";
import useGetPermit from "@/api/tracking/use-get-permit";
import { getBlobErrorMessage } from "@/lib/api-error";

const REVOKE_DELAY = 60 * 1000;

/** Opens an application's permit PDF in a new tab, ready to print. */
export default function useViewPermit() {
  const { mutateAsync, isPending, variables } = useGetPermit();

  const viewPermit = async (trackingReference: string) => {
    // Opened before the request: browsers block tabs that open after a wait.
    const tab = window.open("", "_blank");
    try {
      const permit = await mutateAsync(trackingReference);
      const url = URL.createObjectURL(permit);
      if (!tab) {
        const link = document.createElement("a");
        link.href = url;
        link.download = `Permit_${trackingReference}.pdf`;
        link.click();
      } else if (!tab.closed) {
        tab.location.href = url;
      }
      // The tab needs time to load the PDF before its URL goes away.
      setTimeout(() => URL.revokeObjectURL(url), REVOKE_DELAY);
    } catch (error) {
      tab?.close();
      toast.error(
        await getBlobErrorMessage(error, "Could not open the permit."),
      );
    }
  };

  return { viewPermit, loadingReference: isPending ? variables : undefined };
}
