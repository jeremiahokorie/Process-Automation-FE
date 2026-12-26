import { ExternalLink } from "lucide-react";
import type { VehicleLicenceDocument } from "@/api/transport/types";
import { vehicleLicenceDocumentUrl } from "@/api/transport/urls";
import { Button } from "@/components/ui/button";
import useFileAction from "@/hooks/use-file-action";
import { openFile } from "@/lib/download-utils";
import { fileSize } from "@/lib/vehicle-licence";

/**
 * The licence's documents. Each opens as a file fetched with the token, the
 * same way as on the application review page.
 */
export default function LicenceDocuments({
  licenceId,
  documents,
}: {
  licenceId: number;
  documents: VehicleLicenceDocument[];
}) {
  const { runFileAction, pendingKey } = useFileAction();

  if (documents.length === 0) {
    return <p className="text-sm text-slate-500">No documents recorded.</p>;
  }
  return (
    <ul className="divide-y">
      {documents.map((document) => (
        <li
          key={document.id}
          className="flex flex-wrap items-center justify-between gap-3 py-3"
        >
          <div className="min-w-0">
            <p className="font-medium text-slate-900">{document.label}</p>
            <p className="break-all text-xs text-slate-500">
              {document.available
                ? [document.fileName, fileSize(document.size)]
                    .filter(Boolean)
                    .join(" · ") || "Uploaded"
                : "Not uploaded"}
            </p>
          </div>
          {document.available && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              label="View"
              icon={ExternalLink}
              isLoading={pendingKey === document.id}
              disabled={!!pendingKey}
              onClick={() =>
                runFileAction(
                  document.id,
                  () =>
                    openFile(
                      vehicleLicenceDocumentUrl(licenceId, document.id),
                      {
                        fallbackName: document.fileName ?? document.label,
                      },
                    ),
                  "The document could not be opened.",
                )
              }
            />
          )}
        </li>
      ))}
    </ul>
  );
}
