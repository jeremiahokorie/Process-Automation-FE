import type { Adjustment, Objection } from "@/api/demand-notices/types";
import { ADJUSTMENT_LABELS, formatNaira } from "@/lib/demand-notices";
import useNoticeStep from "../use-notice-step";
import NoteDialog from "./note-dialog";
import ObjectionDecisionDialog from "./objection-decision-dialog";

/** A decision only a super admin or global admin may make. */
export type Decision =
  | {
      kind: "APPROVE_NOTICE" | "REJECT_NOTICE";
      noticeId: number;
      label: string;
    }
  | { kind: "APPROVE_ADJUSTMENT" | "REJECT_ADJUSTMENT"; adjustment: Adjustment }
  | { kind: "DECIDE_OBJECTION"; objection: Objection };

const describe = (adjustment: Adjustment) =>
  `${ADJUSTMENT_LABELS[adjustment.type]}${
    adjustment.amount != null ? ` of ${formatNaira(adjustment.amount)}` : ""
  }${adjustment.noticeNumber ? ` on ${adjustment.noticeNumber}` : ""}`;

export default function DecisionDialogs({
  decision,
  onClose,
}: {
  decision: Decision | null;
  onClose: () => void;
}) {
  if (!decision) return null;
  if (decision.kind === "DECIDE_OBJECTION") {
    return (
      <ObjectionDecisionDialog
        key={decision.objection.id}
        objection={decision.objection}
        onClose={onClose}
      />
    );
  }
  return <NoteDecision decision={decision} onClose={onClose} />;
}

function NoteDecision({
  decision,
  onClose,
}: {
  decision: Exclude<Decision, { kind: "DECIDE_OBJECTION" }>;
  onClose: () => void;
}) {
  const { run, isPending, error } = useNoticeStep();
  const approving =
    decision.kind === "APPROVE_NOTICE" ||
    decision.kind === "APPROVE_ADJUSTMENT";

  if (decision.kind === "APPROVE_NOTICE" || decision.kind === "REJECT_NOTICE") {
    return (
      <NoteDialog
        title={`${approving ? "Approve" : "Reject"} ${decision.label}`}
        confirmLabel={approving ? "Approve notice" : "Reject notice"}
        required={!approving}
        danger={!approving}
        isPending={isPending}
        error={error}
        onClose={onClose}
        description={
          approving
            ? "Once approved, staff can issue the notice to the payer."
            : "The notice goes back to staff with your note, to correct and resubmit."
        }
        onSubmit={(note) =>
          run(
            decision.noticeId,
            approving ? "approve" : "reject",
            { note: note || undefined },
            {
              success: approving ? "Notice approved" : "Notice sent back",
              onDone: onClose,
            },
          )
        }
      />
    );
  }

  // Not a notice decision, so it is a request's.
  const { adjustment } = decision as Extract<
    Decision,
    { adjustment: Adjustment }
  >;
  return (
    <NoteDialog
      title={`${approving ? "Approve" : "Reject"} ${describe(adjustment)}`}
      confirmLabel={approving ? "Approve request" : "Reject request"}
      required={!approving}
      danger={!approving}
      isPending={isPending}
      error={error}
      onClose={onClose}
      description={
        <>
          <p className="break-words">
            <span className="font-medium text-slate-800">Reason:</span>{" "}
            {adjustment.reason}
          </p>
          {adjustment.legalBasis && (
            <p>
              <span className="font-medium text-slate-800">Legal basis:</span>{" "}
              {adjustment.legalBasis}
            </p>
          )}
          {approving && (
            <p>
              {adjustment.type === "CANCELLATION"
                ? "Approving closes the notice as cancelled."
                : "The limit is checked again now, as payments may have arrived since the request."}
            </p>
          )}
        </>
      }
      onSubmit={(note) =>
        run(
          adjustment.noticeId,
          `adjustments/${adjustment.id}/${approving ? "approve" : "reject"}`,
          { note: note || undefined },
          {
            success: approving ? "Request approved" : "Request rejected",
            onDone: onClose,
          },
        )
      }
    />
  );
}
