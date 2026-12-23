import { FileDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import useFileAction from "@/hooks/use-file-action";
import { openFile } from "@/lib/download-utils";

/** Opens the notice PDF in a new tab. A closed notice comes back stamped. */
export default function DocumentCard({
  url,
  fileName,
  fingerprint,
  stamped,
}: {
  url: string;
  fileName: string;
  fingerprint?: string | null;
  /** CANCELLED or REPLACED, for a closed notice. */
  stamped?: string;
}) {
  const { runFileAction, pendingKey } = useFileAction();
  return (
    <div className="space-y-2">
      <Button
        variant="outline"
        icon={FileDown}
        label="Download PDF"
        isLoading={!!pendingKey}
        loadingText="Opening"
        disabled={!!pendingKey}
        onClick={() =>
          runFileAction(
            "pdf",
            () => openFile(url, { fallbackName: fileName }),
            "Could not open the notice PDF.",
          )
        }
      />
      {stamped && (
        <p className="text-xs text-slate-500">The PDF is stamped {stamped}.</p>
      )}
      {fingerprint && (
        <p className="break-all text-[11px] text-slate-500">
          Document fingerprint (SHA-256):{" "}
          <span className="font-mono">{fingerprint}</span>
        </p>
      )}
    </div>
  );
}
