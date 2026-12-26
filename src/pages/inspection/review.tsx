import { useQueryClient } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";
import {
  ArrowLeft,
  ClipboardList,
  ExternalLink,
  Files,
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

const FIELDS_GRID =
  "grid grid-cols-1 gap-x-6 gap-y-4 text-sm sm:grid-cols-2 lg:grid-cols-3";

function Card({
  id,
  title,
  icon,
  children,
}: {
  id?: string;
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className="scroll-mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-900">
        {icon}
        {title}
      </h2>
      {children}
    </section>
  );
}

/** One submitted value under its label; an empty one shows a dash. */
function Field({ label, value }: { label: string; value?: string | null }) {
  return (
    <div>
      <dt className="text-slate-500">{label}</dt>
      <dd className="whitespace-pre-line break-words font-medium text-slate-900">
        {value?.trim() ? value : "—"}
      </dd>
    </div>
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

  const sectionCount = data?.sections.length ?? 0;
  const uploaded = data?.documents.filter((d) => d.available).length ?? 0;

  return (
    <div className="mx-auto max-w-6xl space-y-5 p-6">
      <Link
        to={`/inspection${inspection.trackingReference ? `?trackingReference=${encodeURIComponent(inspection.trackingReference)}` : ""}`}
        className="inline-flex items-center gap-1 text-blue-600 hover:underline"
      >
        <ArrowLeft size={16} /> Back to applications
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <p className="text-sm text-slate-500">
            {[
              data?.serviceLabel ||
                inspection.sourceService?.replace(/_/g, " "),
              inspection.applicationType,
            ]
              .filter(
                (part, index, parts) => part && parts.indexOf(part) === index,
              )
              .join(" · ")}
          </p>
          <h1 className="text-3xl font-bold text-slate-900">
            {data?.applicant?.name || inspection.applicantName}
          </h1>
          <p className="font-mono text-sm text-slate-500">
            {inspection.trackingReference || "—"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-sm font-semibold">
          <StatusText status={inspection.status} />
          <OverriddenBadge inspection={inspection} />
          <PaymentStatusBadge status={inspection.paymentStatus} />
        </div>
      </header>

      {pending && (
        <section
          aria-labelledby="decision-heading"
          className="space-y-4 rounded-xl border border-blue-200 bg-blue-50 p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2
                id="decision-heading"
                className="mb-1 flex items-center gap-2 font-semibold text-slate-900"
              >
                <Gavel size={18} className="text-blue-700" /> Decision
              </h2>
              <p className="text-sm text-slate-600">
                {isUnpaid
                  ? "Awaiting payment: it can be reviewed once the applicant has paid."
                  : "Read the form details and documents below first. Officers mark it as reviewed; a super admin gives final approval."}
              </p>
            </div>
            {canDecide && (
              <Button
                type="button"
                label="Decide"
                icon={Gavel}
                disabled={isUnpaid}
                className="bg-green-700 text-white hover:bg-green-800"
                onClick={() => setDeciding(true)}
              />
            )}
          </div>
          {!isUnpaid && (
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-blue-200 pt-4">
              <StageBar item={item} className="w-full sm:w-[420px]" />
              <p className="text-sm text-slate-600">
                Waiting on <strong>{item.waitingOn}</strong>:{" "}
                {item.waitingOnDetail}
              </p>
            </div>
          )}
        </section>
      )}

      {data && (
        <nav
          aria-label="On this page"
          className="flex flex-wrap gap-2 text-sm text-slate-600"
        >
          <span>
            {sectionCount} {sectionCount === 1 ? "section" : "sections"} of form
            details
          </span>
          <span aria-hidden>·</span>
          <a href="#documents" className="text-blue-600 hover:underline">
            {uploaded} of {data.documents.length} documents uploaded
          </a>
        </nav>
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

      <Card
        title="Applicant"
        icon={<User size={18} className="text-green-700" />}
      >
        <dl className={FIELDS_GRID}>
          <Field
            label="Name"
            value={data?.applicant?.name || inspection.applicantName}
          />
          {data && (
            <>
              <Field label="Email" value={data.applicant?.email} />
              <Field label="Phone" value={data.applicant?.phone} />
            </>
          )}
        </dl>
      </Card>

      {data &&
        (data.sections.length === 0 ? (
          <Card title="Submitted details">
            <p className="text-sm text-slate-500">
              The server returned no form details for this application type.
            </p>
          </Card>
        ) : (
          data.sections.map((section) => (
            <Card
              key={section.title}
              title={section.title}
              icon={<ClipboardList size={18} className="text-green-700" />}
            >
              <dl className={FIELDS_GRID}>
                {section.fields.map((field, index) => (
                  <Field
                    key={`${field.label}-${index}`}
                    label={field.label}
                    value={field.value}
                  />
                ))}
              </dl>
            </Card>
          ))
        ))}

      <Card
        title="What they are applying for"
        icon={<FileText size={18} className="text-green-700" />}
      >
        <DescriptionText value={inspection.description} />
      </Card>

      {data && (
        <Card
          id="documents"
          title={`Uploaded documents (${uploaded} of ${data.documents.length})`}
          icon={<Files size={18} className="text-green-700" />}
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
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900">
                      {document.label}
                    </p>
                    <p className="break-all text-xs text-slate-500">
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
                      label="View"
                      icon={ExternalLink}
                      isLoading={pendingKey === document.id}
                      disabled={!!pendingKey}
                      onClick={() =>
                        runFileAction(
                          document.id,
                          () =>
                            openFile(reviewDocumentUrl(id, document.id), {
                              fallbackName: document.fileName ?? document.label,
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
      )}

      <Card
        title="Review so far"
        icon={<Gavel size={18} className="text-green-700" />}
      >
        <OverrideDetails inspection={inspection} className="mb-3" />
        <dl className={FIELDS_GRID}>
          <Field label="Submitted" value={moment(inspection.createdAt)} />
          <Field
            label="Last action"
            value={
              inspection.assignedTo
                ? `${inspection.assignedTo}, ${moment(inspection.updatedAt)}`
                : "No officer has acted yet"
            }
          />
          {inspection.notes && (
            <Field label="Last comment" value={inspection.notes} />
          )}
        </dl>
      </Card>

      {data && (
        <Card
          title="History"
          icon={<History size={18} className="text-green-700" />}
        >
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
