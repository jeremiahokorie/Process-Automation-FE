import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import type { Adjustment, DemandNotice } from "@/api/demand-notices/types";
import useGetDemandNotice from "@/api/demand-notices/use-get-demand-notice";
import useGetDemandNoticeHistory from "@/api/demand-notices/use-get-demand-notice-history";
import ConfirmAlert from "@/components/ui/alert-dialog/confirm-alert";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import useAccess from "@/hooks/use-access";
import { getErrorMessage } from "@/lib/api-error";
import {
  currentUserName,
  formatNaira,
  isOwnWork,
  isWithdrawn,
  noticeLabel,
  TYPE_LABELS,
} from "@/lib/demand-notices";
import AdjustmentsList from "./components/adjustments-list";
import ApiErrorAlert from "./components/api-error-alert";
import DocumentCard from "./components/document-card";
import HistoryTimeline from "./components/history-timeline";
import KeyDates from "./components/key-dates";
import LiabilitiesTable from "./components/liabilities-table";
import {
  NoticeStatusBadge,
  OverdueTag,
  StageTag,
} from "./components/notice-badges";
import NoticeLinks from "./components/notice-links";
import ObjectionsList from "./components/objections-list";
import DecisionButton from "./components/own-work-button";
import PayerCard from "./components/payer-card";
import PaymentsList from "./components/payments-list";
import Section from "./components/section";
import DecisionDialogs, { Decision } from "./dialogs/decision-dialogs";
import NoticeActions from "./notice-actions";
import useNoticeStep from "./use-notice-step";

/** One demand notice for staff: everything about it, and the next steps the API allows. */
export default function DemandNoticeDetailPage() {
  const { id } = useParams();
  const { data: notice, isLoading, error, refetch } = useGetDemandNotice(id);

  if (isLoading) {
    return <p className="p-6 text-slate-500">Loading the notice…</p>;
  }
  if (error || !notice) {
    return (
      <div className="space-y-3 p-6">
        <p role="alert" className="text-red-700">
          {getErrorMessage(error, "Could not load this notice.")}
        </p>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => refetch()}>
            Try again
          </Button>
          <Link
            to="/demand-notices"
            className="self-center text-blue-700 underline"
          >
            All notices
          </Link>
        </div>
      </div>
    );
  }
  return <NoticeDetail notice={notice} />;
}

function NoticeDetail({ notice }: { notice: DemandNotice }) {
  const { can, isSuperAdmin } = useAccess();
  const step = useNoticeStep();
  const { data: history } = useGetDemandNoticeHistory(notice.id);
  const [decision, setDecision] = useState<Decision | null>(null);
  const [withdrawing, setWithdrawing] = useState<Adjustment | null>(null);
  const me = currentUserName();
  const submitters = (history ?? [])
    .filter(({ action }) => action === "SUBMITTED")
    .map(({ by }) => by);
  const isOwn = isOwnWork(me, notice.createdBy, ...submitters);

  const runStep = (path: string, success: string) =>
    step.run(notice.id, path, {}, { success });

  const pendingAdjustments = notice.adjustments.filter(
    ({ status }) => status === "PENDING",
  ).length;
  const pendingObjections = notice.objections.filter(
    ({ status }) => status === "PENDING",
  ).length;

  return (
    <div className="space-y-4 p-6">
      <Link
        to="/demand-notices"
        className="inline-flex items-center gap-1 text-sm text-blue-700 underline"
      >
        <ArrowLeft size={14} /> All notices
      </Link>

      <header className="space-y-3 rounded-lg border bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 className="font-mono text-2xl font-semibold">
              {notice.noticeNumber ?? "Draft"}
              {!notice.noticeNumber && (
                <span className="ml-2 text-base font-normal text-slate-500">
                  #{notice.id}
                </span>
              )}
            </h2>
            <p className="text-sm text-slate-600">
              {TYPE_LABELS[notice.type]}
              {notice.createdBy && <> · Prepared by {notice.createdBy}</>}
            </p>
            <div className="flex flex-wrap gap-2">
              <NoticeStatusBadge status={notice.status} />
              <OverdueTag overdue={notice.overdue} />
              <StageTag stage={notice.enforcementStage} />
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-500">Balance</p>
            <p className="text-2xl font-bold">{formatNaira(notice.balance)}</p>
            <p className="text-xs text-slate-500">
              of {formatNaira(notice.total)}
            </p>
          </div>
        </div>
        <NoticeActions
          notice={notice}
          isOwn={isOwn}
          runStep={runStep}
          isRunning={step.isPending}
        />
        <ApiErrorAlert message={step.error} />
        {notice.status === "REJECTED" && notice.decisionNote && (
          <p className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            Sent back{notice.decidedBy ? ` by ${notice.decidedBy}` : ""}:{" "}
            {notice.decisionNote}
          </p>
        )}
      </header>

      <NoticeLinks
        notice={notice}
        linkTo={(ref) => `/demand-notices/${ref.id}`}
      />

      <Section title="Liabilities">
        <LiabilitiesTable notice={notice} />
      </Section>

      <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
        <div className="min-w-0 space-y-4">
          <Section title="Payer">
            <PayerCard notice={notice} />
          </Section>
          {notice.notes && (
            <Section title="Internal notes">
              <p className="whitespace-pre-line text-sm">{notice.notes}</p>
              <p className="text-xs text-slate-500">
                Never shown to the payer.
              </p>
            </Section>
          )}
          <Tabs
            defaultValue="payments"
            className="rounded-lg border bg-white p-4"
          >
            <TabsList>
              <TabsTrigger value="payments">
                Payments ({notice.payments.length})
              </TabsTrigger>
              <TabsTrigger value="adjustments">
                Waivers & Cancellations
                {pendingAdjustments > 0 && ` (${pendingAdjustments} pending)`}
              </TabsTrigger>
              <TabsTrigger value="objections">
                Objections
                {pendingObjections > 0 && ` (${pendingObjections} pending)`}
              </TabsTrigger>
              <TabsTrigger value="history">History</TabsTrigger>
            </TabsList>
            <TabsContent value="payments">
              <PaymentsList payments={notice.payments} />
            </TabsContent>
            <TabsContent value="adjustments">
              <AdjustmentsList
                adjustments={notice.adjustments}
                renderActions={(item) =>
                  item.status === "PENDING" && (
                    <>
                      {isSuperAdmin && (
                        <>
                          <DecisionButton
                            size="sm"
                            variant="primary"
                            isOwn={isOwnWork(me, item.requestedBy)}
                            onClick={() =>
                              setDecision({
                                kind: "APPROVE_ADJUSTMENT",
                                adjustment: item,
                              })
                            }
                          >
                            Approve
                          </DecisionButton>
                          <DecisionButton
                            size="sm"
                            variant="outline"
                            className="border-red-300 text-red-700"
                            isOwn={isOwnWork(me, item.requestedBy)}
                            onClick={() =>
                              setDecision({
                                kind: "REJECT_ADJUSTMENT",
                                adjustment: item,
                              })
                            }
                          >
                            Reject
                          </DecisionButton>
                        </>
                      )}
                      {can("DN_W") && (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={step.isPending}
                          onClick={() => setWithdrawing(item)}
                        >
                          Withdraw request
                        </Button>
                      )}
                    </>
                  )
                }
              />
            </TabsContent>
            <TabsContent value="objections">
              <ObjectionsList
                objections={notice.objections}
                renderActions={(item) =>
                  item.status === "PENDING" &&
                  isSuperAdmin && (
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() =>
                        setDecision({
                          kind: "DECIDE_OBJECTION",
                          objection: item,
                        })
                      }
                    >
                      Decide objection
                    </Button>
                  )
                }
              />
            </TabsContent>
            <TabsContent value="history">
              <HistoryTimeline noticeId={notice.id} />
            </TabsContent>
          </Tabs>
        </div>

        <div className="space-y-4">
          <Section title="Key dates">
            <KeyDates notice={notice} />
          </Section>
          <Section title="Document">
            <DocumentCard
              url={`/api/demand-notices/${notice.id}/document`}
              fileName={`${noticeLabel(notice)}.pdf`}
              fingerprint={notice.documentSha256}
              stamped={
                isWithdrawn(notice.status)
                  ? notice.status === "CANCELLED"
                    ? "CANCELLED"
                    : "REPLACED"
                  : undefined
              }
            />
          </Section>
        </div>
      </div>

      <DecisionDialogs decision={decision} onClose={() => setDecision(null)} />
      <ConfirmAlert
        open={!!withdrawing}
        title="Withdraw this request?"
        description="The request will no longer wait for a decision. Another can be made afterwards."
        actionLabel="Withdraw request"
        handleClose={() => setWithdrawing(null)}
        handleSubmit={() => {
          if (withdrawing) {
            step.run(
              notice.id,
              `adjustments/${withdrawing.id}/withdraw`,
              {},
              { success: "Request withdrawn" },
            );
          }
          setWithdrawing(null);
        }}
      />
    </div>
  );
}
