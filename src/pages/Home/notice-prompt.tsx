import { ArrowRight, FileWarning, ReceiptText } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import type { NoticeSummary } from "@/api/demand-notices/types";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatNaira } from "@/lib/demand-notices";
import { cn } from "@/lib/utils";
import { formatDay } from "@/pages/demand-notices/components/format";
import {
  MdaChips,
  OverdueTag,
} from "@/pages/demand-notices/components/notice-badges";

/** More than this many and the pop-up sends the payer to the full list. */
const SHOWN = 3;

const noticePath = (n: NoticeSummary) =>
  `/my-demand-notices/${encodeURIComponent(n.noticeNumber ?? "")}`;

const payBy = (n: NoticeSummary) =>
  n.dueDate
    ? `Pay by ${formatDay(n.dueDate)}`
    : "Payment period starts when the notice is served on you";

function NoticeRow({
  notice,
  onOpen,
}: {
  notice: NoticeSummary;
  onOpen: () => void;
}) {
  return (
    <li className="flex flex-col gap-3 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono font-semibold text-slate-900">
            {notice.noticeNumber}
          </span>
          <OverdueTag overdue={notice.overdue} />
        </div>
        <MdaChips names={notice.mdaNames} />
        <p
          className={cn(
            "text-xs text-slate-500",
            notice.overdue && "font-semibold text-red-600",
          )}
        >
          {payBy(notice)}
        </p>
      </div>
      <div className="flex items-center gap-3 sm:flex-col sm:items-end">
        <span className="text-lg font-bold text-slate-900">
          {formatNaira(notice.balance)}
        </span>
        <Button
          size="sm"
          label="View and pay"
          icon={ArrowRight}
          iconPosition="end"
          onClick={onOpen}
        />
      </div>
    </li>
  );
}

/** Pop-up after sign-in listing the notices the user still owes. */
export function NoticePromptDialog({
  notices,
  open,
  onClose,
}: {
  notices: NoticeSummary[];
  open: boolean;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const go = (path: string) => {
    onClose();
    navigate(path);
  };
  const one = notices.length === 1;
  const total = notices.reduce((sum, n) => sum + n.balance, 0);

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-w-xl" showCloseButton>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <ReceiptText className="text-blue-600" />
            {one
              ? "You have a demand notice to pay"
              : `You have ${notices.length} demand notices to pay`}
          </DialogTitle>
          <DialogDescription>
            {one
              ? "A demand notice has been issued to you."
              : `Demand notices have been issued to you, ${formatNaira(total)} in all.`}{" "}
            Open a notice to read it, download it, pay online or object to it.
            If you have already paid, open the notice and press "I have paid".
          </DialogDescription>
        </DialogHeader>

        <ul className="space-y-3">
          {notices.slice(0, SHOWN).map((notice) => (
            <NoticeRow
              key={notice.id}
              notice={notice}
              onOpen={() => go(noticePath(notice))}
            />
          ))}
        </ul>

        <div className="flex flex-wrap justify-end gap-2">
          {notices.length > SHOWN && (
            <Button
              variant="outline"
              label={`See all ${notices.length} notices`}
              onClick={() => go("/my-demand-notices")}
            />
          )}
          <Button variant="ghost" label="Later" onClick={onClose} />
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** Stays on the dashboard while anything is owed, after the pop-up is closed. */
export function NoticeBanner({ notices }: { notices: NoticeSummary[] }) {
  if (!notices.length) return null;
  const overdue = notices.some((n) => n.overdue);
  const first = notices[0];
  const total = notices.reduce((sum, n) => sum + n.balance, 0);
  const to = notices.length === 1 ? noticePath(first) : "/my-demand-notices";

  return (
    <div
      role="status"
      className={cn(
        "mb-8 flex flex-col gap-4 rounded-2xl border p-5 sm:flex-row sm:items-center sm:justify-between",
        overdue ? "border-red-200 bg-red-50" : "border-amber-200 bg-amber-50",
      )}
    >
      <div className="flex items-start gap-3">
        <FileWarning
          className={cn(
            "mt-0.5 shrink-0",
            overdue ? "text-red-600" : "text-amber-600",
          )}
        />
        <div>
          <p className="font-semibold text-slate-900">
            {notices.length === 1
              ? `Demand notice ${first.noticeNumber}: ${formatNaira(first.balance)} outstanding`
              : `${notices.length} demand notices: ${formatNaira(total)} outstanding`}
          </p>
          <p
            className={cn(
              "text-sm",
              overdue ? "font-semibold text-red-700" : "text-slate-600",
            )}
          >
            {overdue
              ? "Payment is overdue. Pay now to avoid enforcement."
              : payBy(first)}
          </p>
        </div>
      </div>
      <Link
        to={to}
        className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
      >
        {notices.length === 1 ? "View and pay" : "View notices"}
        <ArrowRight size={16} />
      </Link>
    </div>
  );
}
