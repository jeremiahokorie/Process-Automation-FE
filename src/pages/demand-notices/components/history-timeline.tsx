import useGetDemandNoticeHistory from "@/api/demand-notices/use-get-demand-notice-history";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api-error";
import { historyLabel, STATUS_LABELS } from "@/lib/demand-notices";
import { formatMoment } from "./format";

/** The audit trail, newest first. The legal record: every entry is shown. */
export default function HistoryTimeline({ noticeId }: { noticeId: number }) {
  const { data, isLoading, error, refetch } =
    useGetDemandNoticeHistory(noticeId);
  if (isLoading) return <p className="text-sm text-slate-500">Loading…</p>;
  if (error) {
    return (
      <div className="space-y-2 text-sm text-red-700">
        <p role="alert">
          {getErrorMessage(error, "Could not load the history.")}
        </p>
        <Button size="sm" variant="outline" onClick={() => refetch()}>
          Try again
        </Button>
      </div>
    );
  }
  if (!data?.length) {
    return <p className="text-sm text-slate-500">No history recorded.</p>;
  }
  return (
    <ol className="space-y-2 text-sm">
      {data.map((entry, index) => (
        <li
          key={`${entry.at}-${index}`}
          className="rounded border-l-4 border-slate-300 bg-slate-50 px-3 py-2"
        >
          <p>
            <span className="font-medium">{historyLabel(entry.action)}</span>{" "}
            <span className="text-slate-500">
              by {entry.by}, {formatMoment(entry.at)}
            </span>
          </p>
          {entry.fromStatus !== entry.toStatus && entry.toStatus && (
            <p className="text-xs text-slate-500">
              {entry.fromStatus ? `${STATUS_LABELS[entry.fromStatus]} → ` : ""}
              {STATUS_LABELS[entry.toStatus]}
            </p>
          )}
          {entry.details && (
            <p className="whitespace-pre-line break-words">{entry.details}</p>
          )}
        </li>
      ))}
    </ol>
  );
}
