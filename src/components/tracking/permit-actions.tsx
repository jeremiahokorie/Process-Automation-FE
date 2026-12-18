import { Download, Printer } from "lucide-react";
import { ApplicationTracking } from "@/api/tracking/types";
import { useGetTrackingDetails } from "@/api/tracking/use-get-tracking-details";
import { Button } from "@/components/ui/button";
import useViewPermit from "@/hooks/use-view-permit";
import { getLastComment, getPermitStage } from "./permit-stage";

interface IProps {
  application: ApplicationTracking;
}

/** The permit buttons, or the stage the application has reached without one. */
export default function PermitActions({ application }: IProps) {
  const { trackingReference, permitAvailable } = application;
  const { viewPermit, downloadPermit, loadingReference } = useViewPermit();
  const isRejected = !permitAvailable && application.status === "REJECTED";
  // The list has no history, so a rejected row asks for its own.
  const { data: details } = useGetTrackingDetails(
    isRejected && !application.history ? trackingReference : undefined,
  );

  if (permitAvailable) {
    return (
      <>
        <Button
          variant="outline"
          size="sm"
          onClick={() => viewPermit(trackingReference)}
          disabled={!!loadingReference}
          aria-label={`View or print the permit for ${trackingReference}`}
          className="gap-2 text-slate-900"
        >
          <Printer size={14} />
          View / print
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => downloadPermit(trackingReference)}
          disabled={!!loadingReference}
          aria-label={`Download the permit for ${trackingReference}`}
          className="gap-2 text-slate-900"
        >
          <Download size={14} />
          Download
        </Button>
      </>
    );
  }

  const isWithdrawn =
    application.permitStatus === "SUSPENDED" ||
    application.permitStatus === "REVOKED";
  const comment = isWithdrawn
    ? (application.permitStatusReason ?? undefined)
    : isRejected
      ? getLastComment(application.history ?? details?.history)
      : undefined;
  return (
    <p className="text-sm">
      <span className="font-medium">{getPermitStage(application)}</span>
      {comment && <span className="break-words">: {comment}</span>}
    </p>
  );
}
