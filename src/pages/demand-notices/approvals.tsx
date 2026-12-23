import { ColumnDef, PaginationState } from "@tanstack/react-table";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import type {
  Adjustment,
  NoticeSummary,
  Objection,
} from "@/api/demand-notices/types";
import useGetDemandNotice from "@/api/demand-notices/use-get-demand-notice";
import useGetDemandNoticeDashboard from "@/api/demand-notices/use-get-demand-notice-dashboard";
import useGetPendingAdjustments from "@/api/demand-notices/use-get-pending-adjustments";
import useGetPendingObjections from "@/api/demand-notices/use-get-pending-objections";
import { Button } from "@/components/ui/button";
import DataTableSSR from "@/components/ui/table/datatable-ssr";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getErrorMessage } from "@/lib/api-error";
import {
  ADJUSTMENT_LABELS,
  currentUserName,
  formatNaira,
  isOwnWork,
  noticeLabel,
} from "@/lib/demand-notices";
import { formatDay, formatMoment } from "./components/format";
import DecisionButton from "./components/own-work-button";
import DecisionDialogs, { Decision } from "./dialogs/decision-dialogs";
import NoticesTable from "./notices-table";

type Decide = (decision: Decision) => void;

/** Notices, reductions and objections waiting for a super admin, oldest first. */
export default function DemandNoticeApprovalsPage() {
  const { data } = useGetDemandNoticeDashboard();
  const [decision, setDecision] = useState<Decision | null>(null);
  const me = currentUserName();

  const noticeColumns = useMemo<ColumnDef<NoticeSummary>[]>(
    () => [
      {
        header: "Decision",
        id: "decision",
        cell: ({ row }) => (
          <NoticeDecisionCell
            notice={row.original}
            me={me}
            decide={setDecision}
          />
        ),
      },
    ],
    [me],
  );

  return (
    <div className="space-y-4 p-6">
      <div>
        <h2 className="text-2xl font-semibold">Demand notice approvals</h2>
        <p className="text-sm text-gray-600">
          Nobody decides on their own work: notices you prepared or submitted,
          and requests you made, are for another super admin.
        </p>
      </div>
      <Tabs defaultValue="notices">
        <TabsList>
          <TabsTrigger value="notices">
            Notices ({data?.pendingApprovals ?? 0})
          </TabsTrigger>
          <TabsTrigger value="adjustments">
            Waivers & Cancellations ({data?.pendingAdjustments ?? 0})
          </TabsTrigger>
          <TabsTrigger value="objections">
            Objections ({data?.pendingObjections ?? 0})
          </TabsTrigger>
        </TabsList>
        <TabsContent value="notices">
          <NoticesTable
            fixedStatus="PENDING_APPROVAL"
            extraColumns={noticeColumns}
          />
        </TabsContent>
        <TabsContent value="adjustments">
          <AdjustmentsQueue me={me} decide={setDecision} />
        </TabsContent>
        <TabsContent value="objections">
          <ObjectionsQueue decide={setDecision} />
        </TabsContent>
      </Tabs>
      <DecisionDialogs decision={decision} onClose={() => setDecision(null)} />
    </div>
  );
}

/** The list row has no preparer, so the notice is fetched to show it. */
function NoticeDecisionCell({
  notice,
  me,
  decide,
}: {
  notice: NoticeSummary;
  me: string;
  decide: Decide;
}) {
  const { data } = useGetDemandNotice(notice.id);
  const isOwn = isOwnWork(me, data?.createdBy);
  const label = noticeLabel(notice);
  return (
    <div className="space-y-1">
      <p className="text-xs text-slate-500">
        Prepared by {data?.createdBy ?? "…"}
        {data?.submittedAt && <>, submitted {formatMoment(data.submittedAt)}</>}
      </p>
      <div className="flex flex-wrap gap-2">
        <DecisionButton
          size="sm"
          variant="primary"
          isOwn={isOwn}
          disabled={!data}
          onClick={() =>
            decide({ kind: "APPROVE_NOTICE", noticeId: notice.id, label })
          }
        >
          Approve
        </DecisionButton>
        <DecisionButton
          size="sm"
          variant="outline"
          className="border-red-300 text-red-700"
          isOwn={isOwn}
          disabled={!data}
          onClick={() =>
            decide({ kind: "REJECT_NOTICE", noticeId: notice.id, label })
          }
        >
          Reject
        </DecisionButton>
      </div>
    </div>
  );
}

const usePaging = () => {
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  return { pagination, setPagination };
};

const noticeLink = (item: {
  noticeId: number;
  noticeNumber: string | null;
}) => (
  <Link
    to={`/demand-notices/${item.noticeId}`}
    className="whitespace-nowrap font-mono font-semibold text-blue-700 underline"
  >
    {item.noticeNumber ?? `Draft #${item.noticeId}`}
  </Link>
);

function QueueError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <div className="space-y-3 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
      <p role="alert">{getErrorMessage(error)}</p>
      <Button size="sm" variant="outline" onClick={retry}>
        Try again
      </Button>
    </div>
  );
}

function AdjustmentsQueue({ me, decide }: { me: string; decide: Decide }) {
  const { pagination, setPagination } = usePaging();
  const { data, isLoading, error, refetch } = useGetPendingAdjustments({
    page: pagination.pageIndex,
    size: pagination.pageSize,
  });
  const columns = useMemo<ColumnDef<Adjustment>[]>(
    () => [
      {
        header: "Notice",
        id: "notice",
        cell: ({ row }) => noticeLink(row.original),
      },
      { header: "Payer", accessorKey: "payerName" },
      {
        header: "Request",
        id: "request",
        cell: ({ row }) => {
          const item = row.original;
          return (
            <div className="max-w-72 space-y-1">
              <p className="font-medium">
                {ADJUSTMENT_LABELS[item.type]}
                {item.amount != null && <> of {formatNaira(item.amount)}</>}
                {item.lineNo != null && (
                  <span className="text-slate-500">
                    {" "}
                    on liability {item.lineNo}
                  </span>
                )}
              </p>
              <p className="break-words text-xs">{item.reason}</p>
              {item.legalBasis && (
                <p className="text-xs text-slate-500">
                  Legal basis: {item.legalBasis}
                </p>
              )}
            </div>
          );
        },
      },
      {
        header: "Requested",
        id: "requested",
        cell: ({ row }) => (
          <div className="text-xs">
            <p className="font-medium">{row.original.requestedBy}</p>
            <p className="text-slate-500">
              {formatMoment(row.original.requestedAt)}
            </p>
          </div>
        ),
      },
      {
        header: "Decision",
        id: "decision",
        cell: ({ row }) => {
          const isOwn = isOwnWork(me, row.original.requestedBy);
          return (
            <div className="flex flex-wrap gap-2">
              <DecisionButton
                size="sm"
                variant="primary"
                isOwn={isOwn}
                onClick={() =>
                  decide({
                    kind: "APPROVE_ADJUSTMENT",
                    adjustment: row.original,
                  })
                }
              >
                Approve
              </DecisionButton>
              <DecisionButton
                size="sm"
                variant="outline"
                className="border-red-300 text-red-700"
                isOwn={isOwn}
                onClick={() =>
                  decide({
                    kind: "REJECT_ADJUSTMENT",
                    adjustment: row.original,
                  })
                }
              >
                Reject
              </DecisionButton>
            </div>
          );
        },
      },
    ],
    [decide, me],
  );
  if (error && !data) return <QueueError error={error} retry={refetch} />;
  return (
    <DataTableSSR
      columns={columns}
      data={data?.content ?? []}
      pagination={pagination}
      setPagination={setPagination}
      pageCount={data?.totalPages ?? 0}
      totalRecords={data?.totalElements ?? 0}
      pageSizeOptions={[10, 20, 50]}
      isLoading={isLoading}
      isSearchable={false}
    />
  );
}

function ObjectionsQueue({ decide }: { decide: Decide }) {
  const { pagination, setPagination } = usePaging();
  const { data, isLoading, error, refetch } = useGetPendingObjections({
    page: pagination.pageIndex,
    size: pagination.pageSize,
  });
  const columns = useMemo<ColumnDef<Objection>[]>(
    () => [
      {
        header: "Notice",
        id: "notice",
        cell: ({ row }) => noticeLink(row.original),
      },
      { header: "Payer", accessorKey: "payerName" },
      {
        header: "Grounds",
        id: "grounds",
        cell: ({ row }) => (
          <p className="line-clamp-3 max-w-96 whitespace-pre-line break-words text-xs">
            {row.original.grounds}
          </p>
        ),
      },
      {
        header: "Received",
        id: "received",
        cell: ({ row }) => (
          <div className="text-xs">
            <p className="font-medium">{formatDay(row.original.receivedOn)}</p>
            <p className="text-slate-500">
              {row.original.filedByPayer
                ? "Filed by the payer"
                : `Recorded by ${row.original.recordedBy ?? "staff"}`}
            </p>
          </div>
        ),
      },
      {
        header: "Decision",
        id: "decision",
        cell: ({ row }) => (
          <Button
            size="sm"
            variant="primary"
            onClick={() =>
              decide({ kind: "DECIDE_OBJECTION", objection: row.original })
            }
          >
            Decide
          </Button>
        ),
      },
    ],
    [decide],
  );
  if (error && !data) return <QueueError error={error} retry={refetch} />;
  return (
    <DataTableSSR
      columns={columns}
      data={data?.content ?? []}
      pagination={pagination}
      setPagination={setPagination}
      pageCount={data?.totalPages ?? 0}
      totalRecords={data?.totalElements ?? 0}
      pageSizeOptions={[10, 20, 50]}
      isLoading={isLoading}
      isSearchable={false}
    />
  );
}
