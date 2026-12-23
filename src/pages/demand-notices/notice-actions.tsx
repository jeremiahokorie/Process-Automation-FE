import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type {
  AdjustmentType,
  DemandNotice,
  NoticeAction,
} from "@/api/demand-notices/types";
import ConfirmAlert from "@/components/ui/alert-dialog/confirm-alert";
import { Button } from "@/components/ui/button";
import useAccess from "@/hooks/use-access";
import {
  ACTION_LABELS,
  enforcementBlocker,
  isLive,
  noticeLabel,
} from "@/lib/demand-notices";
import { cn } from "@/lib/utils";
import { formatDay } from "./components/format";
import DecisionButton from "./components/own-work-button";
import AdjustmentDialog from "./dialogs/adjustment-dialog";
import DecisionDialogs, { Decision } from "./dialogs/decision-dialogs";
import EnforcementDialog from "./dialogs/enforcement-dialog";
import RecordObjectionDialog from "./dialogs/record-objection-dialog";
import ReviseDialog from "./dialogs/revise-dialog";
import ServiceDialog from "./dialogs/service-dialog";

/** The order buttons appear in; PAY and OBJECT are the payer's. */
const STAFF_ACTIONS: NoticeAction[] = [
  "EDIT",
  "SUBMIT",
  "APPROVE",
  "REJECT",
  "ISSUE",
  "RECORD_SERVICE",
  "REVISE",
  "REQUEST_WAIVER",
  "REQUEST_CONCESSION",
  "REQUEST_CANCELLATION",
  "RECORD_OBJECTION",
  "SEND_REMINDER",
  "SEND_FINAL_NOTICE",
  "AUTHORISE_ENFORCEMENT",
];

const ADJUSTMENTS: Partial<Record<NoticeAction, AdjustmentType>> = {
  REQUEST_WAIVER: "WAIVER",
  REQUEST_CONCESSION: "CONCESSION",
  REQUEST_CANCELLATION: "CANCELLATION",
};

const PRIMARY: NoticeAction[] = [
  "SUBMIT",
  "APPROVE",
  "ISSUE",
  "RECORD_SERVICE",
];
const DANGER: NoticeAction[] = [
  "REJECT",
  "REQUEST_CANCELLATION",
  "AUTHORISE_ENFORCEMENT",
];

interface IProps {
  notice: DemandNotice;
  /** The signed-in user prepared or submitted it, so may not decide on it. */
  isOwn: boolean;
  /** Runs a step with no form: submit and issue. */
  runStep: (path: string, success: string) => void;
  isRunning: boolean;
}

/** The buttons the API lists in `actions`, and the dialog each opens. */
export default function NoticeActions({
  notice,
  isOwn,
  runStep,
  isRunning,
}: IProps) {
  const navigate = useNavigate();
  const { can } = useAccess();
  const [open, setOpen] = useState<NoticeAction | null>(null);
  const [decision, setDecision] = useState<Decision | null>(null);
  const close = () => setOpen(null);
  const label = noticeLabel(notice);
  const actions = STAFF_ACTIONS.filter((action) =>
    notice.actions.includes(action),
  );

  const press = (action: NoticeAction) => {
    if (action === "EDIT") navigate(`/demand-notices/${notice.id}/edit`);
    else if (action === "SUBMIT") runStep("submit", "Submitted for approval");
    else if (action === "APPROVE" || action === "REJECT") {
      setDecision({
        kind: action === "APPROVE" ? "APPROVE_NOTICE" : "REJECT_NOTICE",
        noticeId: notice.id,
        label,
      });
    } else setOpen(action);
  };

  // Why reminders are not offered, for staff who may send them.
  const blocker =
    can("DN_W") &&
    isLive(notice.status) &&
    !notice.actions.includes("SEND_REMINDER") &&
    !notice.actions.includes("SEND_FINAL_NOTICE") &&
    notice.enforcementStage !== "ENFORCEMENT"
      ? enforcementBlocker(notice)
      : null;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {actions.map((action) => {
          const props = {
            size: "sm" as const,
            variant: PRIMARY.includes(action)
              ? ("primary" as const)
              : ("outline" as const),
            className: cn(
              DANGER.includes(action) &&
                "border-red-300 text-red-700 hover:bg-red-50",
            ),
            disabled: isRunning,
            onClick: () => press(action),
            children: ACTION_LABELS[action],
          };
          return action === "APPROVE" || action === "REJECT" ? (
            <DecisionButton key={action} isOwn={isOwn} {...props} />
          ) : (
            <Button key={action} {...props} />
          );
        })}
        {blocker && (
          <span title={blocker} className="inline-flex">
            <Button size="sm" variant="outline" disabled>
              Send reminder
            </Button>
          </span>
        )}
      </div>
      {isOwn && notice.actions.includes("APPROVE") && (
        <p className="text-xs text-amber-700">
          You prepared or submitted this notice. Another super admin must
          decide.
        </p>
      )}
      {blocker && (
        <p className="text-xs text-slate-600">
          Reminders and the final notice are not possible yet: {blocker}.
          {notice.enforceableFrom &&
            ` Enforceable from ${formatDay(notice.enforceableFrom)}.`}
        </p>
      )}

      <ConfirmAlert
        open={open === "ISSUE"}
        title={`Issue ${label}?`}
        description="Issue this notice? It will be numbered, the payer will be notified, and it can no longer be edited. Corrections will need a revision."
        actionLabel="Issue notice"
        handleClose={close}
        handleSubmit={() => {
          close();
          runStep("issue", "Notice issued and the payer notified");
        }}
      />
      {open === "RECORD_SERVICE" && (
        <ServiceDialog notice={notice} onClose={close} />
      )}
      {open === "REVISE" && <ReviseDialog notice={notice} onClose={close} />}
      {open && ADJUSTMENTS[open] && (
        <AdjustmentDialog
          key={open}
          notice={notice}
          type={ADJUSTMENTS[open]!}
          onClose={close}
        />
      )}
      {open === "RECORD_OBJECTION" && (
        <RecordObjectionDialog notice={notice} onClose={close} />
      )}
      {(open === "SEND_REMINDER" ||
        open === "SEND_FINAL_NOTICE" ||
        open === "AUTHORISE_ENFORCEMENT") && (
        <EnforcementDialog
          key={open}
          notice={notice}
          stage={
            open === "SEND_REMINDER"
              ? "REMINDER"
              : open === "SEND_FINAL_NOTICE"
                ? "FINAL_NOTICE"
                : "ENFORCEMENT"
          }
          onClose={close}
        />
      )}
      <DecisionDialogs decision={decision} onClose={() => setDecision(null)} />
    </div>
  );
}
