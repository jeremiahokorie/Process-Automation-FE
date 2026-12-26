import { useQueryClient } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";
import {
  ArrowLeft,
  ExternalLink,
  FileText,
  Gavel,
  History,
  Info,
  Loader2,
  User,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import type { Inspection } from "@/api/inspection/types";
import useGetApplicationReview, {
  reviewDocumentUrl,
} from "@/api/inspection/use-get-application-review";
import useGetInspection from "@/api/inspection/use-get-inspectation";
import QueryKeys from "@/api/query-keys";
import StageBar from "@/components/approval/stage-bar";
import {
  OverriddenBadge,
  OverrideDetails,
} from "@/components/approval/override-info";
import DescriptionText from "@/components/declaration/description-text";
import PaymentStatusBadge from "@/components/payment/payment-status-badge";
import { Button } from "@/components/ui/button";
import StatusText from "@/components/ui/table/status-text";
import useAccess from "@/hooks/use-access";
import useFileAction from "@/hooks/use-file-action";
import { getErrorMessage } from "@/lib/api-error";
import {
  isPendingRequest,
  stageLabel,
  toPipelineItem,
} from "@/lib/approval-pipeline";
import { openFile } from "@/lib/download-utils";
import InspectionModal from "./inspection-modal";

const moment = (value?: string | null) => {
  if (!value) return "—";
  try {
    return format(parseISO(value), "d MMM yyyy, h:mm a");
  } catch {
    return value;
  }
};

const fileSize = (bytes: number | null) =>
  bytes == null
    ? ""
    : bytes < 1024 * 1024
      ? `${Math.max(1, Math.round(bytes / 1024))} KB`
      : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

function Card({
  title,
  icon,
  children,
}: {
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-lg border bg-white p-5 shadow-sm">
      <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-slate-900">
        {icon}
        {title}
      </h2>
      {children}
    </section>
  );
}

/** Older API builds: the review list is the only source, so find it there. */
function useListedInspection(id: number, enabled: boolean) {
  const first = useGetInspection({ page: 0, size: 1 }, enabled);
  const total = first.data?.totalElements ?? 0;
  const all = useGetInspection({ page: 0, size: total }, enabled && total > 0);
  const inspection = useMemo(
    () =>
      ((all.data?.content ?? []) as Inspection[]).find(
        (item) => item.id === id,
      ),
    [all.data, id],
  );
  return {
    inspection,
    isLoading: first.isLoading || (total > 0 && all.isLoading),
    error: first.error || all.error,
  };
}

/**
 * Everything an applicant submitted, their documents and the history, for an
 * officer or admin to read before approving or rejecting.
 */
export default function ApplicationReviewPage() {
  const params = useParams();
  const id = Number(params.id);
  const queryClient = useQueryClient();
  const { can, isSuperAdmin } = useAccess();
  const { runFileAction, pendingKey } = useFileAction();
  const [deciding, setDeciding] = useState(false);

  const review = useGetApplicationReview(Number.isFinite(id) ? id : undefined);
  // Without the review endpoint (404), fall back to the review list.
  const notAvailable = review.isError;
  const listed = useListedInspection(id, notAvailable);

  const inspection = review.data?.inspection ?? listed.inspection;
  const isLoading = review.isLoading || (notAvailable && listed.isLoading);
  const canDecide = can("INSP_W", "INSP_A") || isSuperAdmin;

  if (isLoading) {
    return (
      <p className="flex items-center gap-2 p-6 text-slate-500">
        <Loader2 className="animate-spin" size={18} /> Loading the
        application...
      </p>
    );
  }

  if (!inspection) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 p-6">
        <Link
          to="/inspection"
          className="inline-flex items-center gap-1 text-blue-600 hover:underline"
        >
          <ArrowLeft size={16} /> Back to applications
        </Link>
        <p role="alert" className="rounded-md border bg-white p-4 text-red-700">
          {listed.error
            ? getErrorMessage(
                listed.error,
                "The application could not be loaded.",
              )
            : "This application was not found."}
        </p>
      </div>
    );
  }

  const data = review.data;
  const pending = isPendingRequest(inspection);
  const item = toPipelineItem(inspection);
  const isUnpaid = inspection.paymentStatus === "UNPAID";
  const reviewMissing =
    notAvailable && (review.error as any)?.response?.status === 404;

  const onDecisionClosed = () => {
    setDeciding(false);
    queryClient.invalidateQueries({
      queryKey: [QueryKeys.GET_APPLICATION_REVIEW, id],
    });
  };

  return (
    <div className="mx-auto max-w-5xl space-y-5 p-6">
      <Link
        to={`/inspection${inspection.trackingReference ? `?trackingReference=${encodeURIComponent(inspection.trackingReference)}` : ""}`}
        className="inline-flex items-center gap-1 text-blue-600 hover:underline"
      >
        <ArrowLeft size={16} /> Back to applications
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-4 rounded-lg border bg-white p-5 shadow-sm">
        <div className="space-y-1">
          <p className="text-sm text-slate-500">Application summary</p>
          <h1 className="text-2xl font-bold text-slate-900">
            {data?.applicant?.name || inspection.applicantName}
          </h1>
          <p className="text-slate-700">
            {data?.serviceLabel || inspection.applicationType}
          </p>
          <p className="font-mono text-sm text-slate-500">
            {inspection.trackingReference || "—"}
          </p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className="flex items-center gap-3 text-sm font-semibold">
            <StatusText status={inspection.status} />
            <OverriddenBadge inspection={inspection} />
            <PaymentStatusBadge status={inspection.paymentStatus} />
          </div>
          {canDecide && pending && (
            <Button
              type="button"
              label="Approve or reject"
              icon={Gavel}
              disabled={isUnpaid}
              className="bg-green-700 text-white hover:bg-green-700"
              onClick={() => setDeciding(true)}
            />
          )}
          {isUnpaid && (
            <p className="text-xs text-amber-700">
              Awaiting payment: it can be reviewed once the applicant has paid.
            </p>
          )}
        </div>
      </header>

      {pending && !isUnpaid && (
        <section className="rounded-lg border bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <StageBar item={item} className="w-full sm:w-[420px]" />
            <p className="text-sm text-slate-600">
              Waiting on <strong>{item.waitingOn}</strong>:{" "}
              {item.waitingOnDetail}
            </p>
          </div>
        </section>
      )}

      {notAvailable && (
        <p
          role={reviewMissing ? "status" : "alert"}
          className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900"
        >
          <Info size={16} className="mt-0.5 shrink-0" />
          {reviewMissing
            ? "The full form and uploaded documents can't be shown yet: the server does not provide them. Below is what the review list has."
            : `The full form and documents could not be loaded: ${getErrorMessage(review.error)}`}
        </p>
      )}

      <Card title="What they are applying for" icon={<FileText size={18} />}>
        <DescriptionText value={inspection.description} />
      </Card>

      <div className="grid gap-5 md:grid-cols-2">
        <Card title="Applicant" icon={<User size={18} />}>
          <dl className="space-y-2 text-sm">
            <div>
              <dt className="text-slate-500">Name</dt>
              <dd className="font-medium">
                {data?.applicant?.name || inspection.applicantName || "—"}
              </dd>
            </div>
            {data && (
              <>
                <div>
                  <dt className="text-slate-500">Email</dt>
                  <dd>{data.applicant?.email || "—"}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Phone</dt>
                  <dd>{data.applicant?.phone || "—"}</dd>
                </div>
              </>
            )}
          </dl>
        </Card>
        <Card title="Review so far" icon={<Gavel size={18} />}>
          <OverrideDetails inspection={inspection} className="mb-3" />
          <dl className="space-y-2 text-sm">
            <div>
              <dt className="text-slate-500">Submitted</dt>
              <dd>{moment(inspection.createdAt)}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Last action</dt>
              <dd>
                {inspection.assignedTo
                  ? `${inspection.assignedTo}, ${moment(inspection.updatedAt)}`
                  : "No officer has acted yet"}
              </dd>
            </div>
            {inspection.notes && (
              <div>
                <dt className="text-slate-500">Last comment</dt>
                <dd className="whitespace-pre-line">{inspection.notes}</dd>
              </div>
            )}
          </dl>
        </Card>
      </div>

      {data && (
        <>
          {data.sections.length === 0 ? (
            <Card title="Submitted details">
              <p className="text-sm text-slate-500">
                The server returned no form details for this application type.
              </p>
            </Card>
          ) : (
            data.sections.map((section) => (
              <Card key={section.title} title={section.title}>
                <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                  {section.fields.map((field, index) => (
                    <div key={`${field.label}-${index}`}>
                      <dt className="text-slate-500">{field.label}</dt>
                      <dd className="whitespace-pre-line break-words font-medium text-slate-900">
                        {field.value?.trim() ? field.value : "—"}
                      </dd>
                    </div>
                  ))}
                </dl>
              </Card>
            ))
          )}

          <Card
            title={`Uploaded documents (${data.documents.filter((d) => d.available).length} of ${data.documents.length})`}
            icon={<FileText size={18} />}
          >
            {data.documents.length === 0 ? (
              <p className="text-sm text-slate-500">
                This application type has no documents.
              </p>
            ) : (
              <ul className="divide-y">
                {data.documents.map((document) => (
                  <li
                    key={document.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <div>
                      <p className="font-medium text-slate-900">
                        {document.label}
                      </p>
                      <p className="text-xs text-slate-500">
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
                        label="Open"
                        icon={ExternalLink}
                        isLoading={pendingKey === document.id}
                        disabled={!!pendingKey}
                        onClick={() =>
                          runFileAction(
                            document.id,
                            () =>
                              openFile(reviewDocumentUrl(id, document.id), {
                                fallbackName:
                                  document.fileName ?? document.label,
                              }),
                            "The document could not be opened.",
                          )
                        }
                      />
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title="History" icon={<History size={18} />}>
            {data.history.length === 0 ? (
              <p className="text-sm text-slate-500">No history recorded.</p>
            ) : (
              <ol className="space-y-3 border-l pl-4">
                {data.history.map((entry, index) => (
                  <li key={index} className="text-sm">
                    <p className="font-medium text-slate-900">
                      {stageLabel(entry.stage)}{" "}
                      <span className="text-slate-500">
                        ({entry.status.replace(/_/g, " ")})
                      </span>
                    </p>
                    <p className="text-xs text-slate-500">
                      {moment(entry.changedAt)}
                      {entry.changedBy ? ` · ${entry.changedBy}` : ""}
                    </p>
                    {entry.comment && (
                      <p className="mt-1 whitespace-pre-line text-slate-700">
                        {entry.comment}
                      </p>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </Card>
        </>
      )}

      {canDecide && (
        <InspectionModal
          open={deciding}
          handleClose={onDecisionClosed}
          selectedInspection={inspection}
        />
      )}
    </div>
  );
}
