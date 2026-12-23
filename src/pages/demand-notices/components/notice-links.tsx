import { Link } from "react-router-dom";
import type { DemandNotice } from "@/api/demand-notices/types";

/** Links between a revision and the notice it replaces. */
export default function NoticeLinks({
  notice,
  linkTo,
}: {
  notice: DemandNotice;
  /** Where a linked notice opens. Payers see only issued notices, by number. */
  linkTo: (ref: { id: number; noticeNumber: string | null }) => string | null;
}) {
  const { revisionOf, supersededBy } = notice;
  const supersededLink = supersededBy && linkTo(supersededBy);
  const revisionLink = revisionOf && linkTo(revisionOf);
  return (
    <>
      {notice.status === "SUPERSEDED" && supersededBy && (
        <div
          role="status"
          className="rounded-md border border-slate-400 bg-slate-100 p-3 text-sm"
        >
          This notice has been replaced by{" "}
          {supersededLink ? (
            <Link
              to={supersededLink}
              className="font-semibold text-blue-700 underline"
            >
              {supersededBy.noticeNumber ?? `Draft #${supersededBy.id}`}
            </Link>
          ) : (
            <strong>{supersededBy.noticeNumber}</strong>
          )}
          . What was paid on it carries over.
        </div>
      )}
      {revisionOf && (
        <div className="rounded-md border border-blue-200 bg-blue-50 p-3 text-sm">
          Revision {notice.revisionNumber} of{" "}
          {revisionLink ? (
            <Link
              to={revisionLink}
              className="font-semibold text-blue-700 underline"
            >
              {revisionOf.noticeNumber ?? `Draft #${revisionOf.id}`}
            </Link>
          ) : (
            <strong>{revisionOf.noticeNumber}</strong>
          )}
          {notice.revisionReason && <>: {notice.revisionReason}</>}
        </div>
      )}
    </>
  );
}
