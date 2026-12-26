import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";
import type { DemandNotice } from "@/api/demand-notices/types";
import { myNoticeUrl } from "@/api/demand-notices/use-get-my-demand-notice";
import useGetMyDemandNotice from "@/api/demand-notices/use-get-my-demand-notice";
import useObjectDemandNotice from "@/api/demand-notices/use-object-demand-notice";
import { Button } from "@/components/ui/button";
import { TextArea, TextField } from "@/components/ui/forms";
import { getErrorMessage } from "@/lib/api-error";
import {
  formatNaira,
  isLive,
  isWithdrawn,
  outstanding,
  STATUS_LABELS,
  toAmount,
  TYPE_LABELS,
} from "@/lib/demand-notices";
import {
  PayerObjectionSchema,
  paymentSchema,
} from "@/validations/demand-notice-schema";
import AdjustmentsList from "./components/adjustments-list";
import DocumentCard from "./components/document-card";
import { formatDay } from "./components/format";
import KeyDates from "./components/key-dates";
import LiabilitiesTable from "./components/liabilities-table";
import {
  NoticeStatusBadge,
  OverdueTag,
  StageTag,
} from "./components/notice-badges";
import NoticeLinks from "./components/notice-links";
import ObjectionsList from "./components/objections-list";
import PaymentsList from "./components/payments-list";
import Section from "./components/section";
import FormDialog from "./dialogs/form-dialog";
import usePayNotice, { useReloadMyNotices } from "./use-pay-notice";

/** What the header says once nothing more is owed. */
const CLOSED_TEXT: Partial<Record<DemandNotice["status"], string>> = {
  SETTLED: "Paid in full",
  CANCELLED: "This notice was cancelled",
  SUPERSEDED: "Replaced by a revised notice",
};

const payerLink = (ref: { noticeNumber: string | null }) =>
  ref.noticeNumber
    ? `/my-demand-notices/${encodeURIComponent(ref.noticeNumber)}`
    : null;

/** One of the payer's notices: what is owed and why, and paying or objecting. */
export default function MyDemandNoticePage() {
  const { noticeNumber } = useParams();
  const {
    data: notice,
    isLoading,
    error,
    refetch,
  } = useGetMyDemandNotice(noticeNumber);
  if (isLoading)
    return <p className="p-6 text-slate-500">Loading your notice…</p>;
  if (error || !notice) {
    return (
      <div className="space-y-3 p-6">
        <p role="alert" className="text-red-700">
          {getErrorMessage(error, "Could not load this notice.")}
        </p>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => refetch()}>
            Try again
          </Button>
          <Link
            to="/my-demand-notices"
            className="self-center text-blue-700 underline"
          >
            My demand notices
          </Link>
        </div>
      </div>
    );
  }
  return <MyNotice notice={notice} />;
}

function MyNotice({ notice }: { notice: DemandNotice }) {
  const number = notice.noticeNumber ?? "";
  const [objecting, setObjecting] = useState(false);
  const approvedReductions = notice.adjustments.filter(
    ({ status }) => status === "APPROVED",
  );

  return (
    <div className="space-y-4 p-6">
      <Link
        to="/my-demand-notices"
        className="inline-flex items-center gap-1 text-sm text-blue-700 underline"
      >
        <ArrowLeft size={14} /> My demand notices
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-4 rounded-lg border bg-white p-4 shadow-sm">
        <div className="space-y-1">
          <h2 className="font-mono text-2xl font-semibold">{number}</h2>
          <p className="text-sm text-slate-600">{TYPE_LABELS[notice.type]}</p>
          <div className="flex flex-wrap gap-2">
            <NoticeStatusBadge status={notice.status} />
            <OverdueTag overdue={notice.overdue} />
            <StageTag stage={notice.enforcementStage} />
          </div>
        </div>
        <div className="text-right">
          <p className="text-sm text-slate-500">Amount outstanding</p>
          <p className="text-4xl font-bold text-slate-900">
            {formatNaira(outstanding(notice))}
          </p>
          {isLive(notice.status) ? (
            <>
              <p
                className={
                  notice.overdue
                    ? "font-semibold text-red-700"
                    : "text-slate-700"
                }
              >
                {notice.dueDate
                  ? `Pay by ${formatDay(notice.dueDate)}`
                  : "The payment period starts when the notice is served on you"}
              </p>
              {notice.objectionDeadline && (
                <p className="text-sm text-slate-600">
                  Object by {formatDay(notice.objectionDeadline)}
                </p>
              )}
            </>
          ) : (
            // The dates stay under Key dates.
            <p className="font-semibold text-slate-700">
              {CLOSED_TEXT[notice.status] ?? STATUS_LABELS[notice.status]}
            </p>
          )}
        </div>
      </header>

      <NoticeLinks notice={notice} linkTo={payerLink} />

      {notice.status !== "SUPERSEDED" &&
        (notice.actions.includes("PAY") ||
          notice.actions.includes("OBJECT")) && (
          <PayPanel notice={notice} onObject={() => setObjecting(true)} />
        )}

      <Section title="What this notice is for">
        <LiabilitiesTable notice={notice} />
      </Section>

      <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
        <div className="min-w-0 space-y-4">
          <Section title="Payments">
            <PaymentsList payments={notice.payments} />
          </Section>
          {approvedReductions.length > 0 && (
            <Section title="Reductions">
              <AdjustmentsList adjustments={approvedReductions} />
            </Section>
          )}
          <Section title="Your objections">
            <ObjectionsList
              objections={notice.objections}
              emptyText="You have not objected to this notice."
            />
          </Section>
        </div>
        <div className="space-y-4">
          <Section title="Key dates">
            <KeyDates notice={notice} forPayer />
          </Section>
          <Section title="Document">
            <DocumentCard
              url={`${myNoticeUrl(number)}/document`}
              fileName={`${number}.pdf`}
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

      {objecting && (
        <ObjectDialog notice={notice} onClose={() => setObjecting(false)} />
      )}
    </div>
  );
}

function PayPanel({
  notice,
  onObject,
}: {
  notice: DemandNotice;
  onObject: () => void;
}) {
  const number = notice.noticeNumber ?? "";
  const balance = outstanding(notice);
  const { payNow, isPaying, confirmPaid, isConfirming } = usePayNotice(number);
  const { control, handleSubmit, watch } = useForm<{ amount: string }>({
    resolver: zodResolver(paymentSchema(balance)),
    defaultValues: { amount: "" },
  });
  const amount = watch("amount");
  const paying = amount.trim() ? toAmount(amount) : balance;
  const canPay = notice.actions.includes("PAY");

  return (
    <section className="space-y-3 rounded-lg border-2 border-green-600 bg-white p-4 shadow-sm">
      {canPay && (
        <form
          noValidate
          onSubmit={handleSubmit((form) =>
            payNow(form.amount.trim() ? toAmount(form.amount) : undefined),
          )}
          className="flex flex-wrap items-end gap-3"
        >
          <div className="w-60">
            <TextField
              id="amount"
              name="amount"
              control={control}
              label="Amount to pay (₦)"
              inputMode="decimal"
              placeholder={`${balance.toFixed(2)} (the full balance)`}
            />
          </div>
          <Button
            type="submit"
            label={`Pay ${formatNaira(paying)}`}
            loadingText="Opening Paystack"
            isLoading={isPaying}
            disabled={isPaying || isConfirming}
            className="bg-green-700 text-white hover:bg-green-800"
          />
          <Button
            type="button"
            variant="outline"
            icon={RefreshCw}
            label="I have paid"
            loadingText="Checking"
            isLoading={isConfirming}
            disabled={isPaying || isConfirming}
            onClick={confirmPaid}
          />
        </form>
      )}
      {canPay && (
        <p className="text-xs text-slate-500">
          Leave the amount empty to pay the whole balance, or enter part of it.
          You pay securely through Paystack.
        </p>
      )}
      {notice.actions.includes("OBJECT") && (
        <div className="flex flex-wrap items-center gap-3 border-t pt-3 text-sm">
          <p className="text-slate-600">
            Do you dispute this notice?
            {notice.objectionDeadline &&
              ` You can object until ${formatDay(notice.objectionDeadline)}.`}
          </p>
          <Button variant="outline" size="sm" onClick={onObject}>
            Object to this notice
          </Button>
        </div>
      )}
    </section>
  );
}

function ObjectDialog({
  notice,
  onClose,
}: {
  notice: DemandNotice;
  onClose: () => void;
}) {
  const reload = useReloadMyNotices();
  const { mutate, isPending } = useObjectDemandNotice();
  const [error, setError] = useState("");
  const { control, handleSubmit } = useForm<{ grounds: string }>({
    resolver: zodResolver(PayerObjectionSchema),
    defaultValues: { grounds: "" },
  });
  return (
    <FormDialog
      title={`Object to ${notice.noticeNumber}`}
      confirmLabel="Send objection"
      isPending={isPending}
      error={error}
      onClose={onClose}
      onSubmit={handleSubmit(({ grounds }) => {
        setError("");
        mutate(
          { noticeNumber: notice.noticeNumber ?? "", grounds: grounds.trim() },
          {
            onSuccess: () => {
              toast.success("Your objection has been sent");
              reload();
              onClose();
            },
            onError: (err: any) => {
              setError(getErrorMessage(err));
              if (err?.response?.status === 409) reload();
            },
          },
        );
      })}
      description={
        <p>
          State why you dispute this notice. While your objection is being
          considered, no enforcement will be taken. You will be emailed the
          decision.
        </p>
      }
    >
      <TextArea
        name="grounds"
        control={control}
        rows={7}
        label="Grounds of your objection (at least 20 characters)"
        asterik
      />
    </FormDialog>
  );
}
