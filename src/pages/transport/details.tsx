import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";
import {
  ArrowLeft,
  Ban,
  Car,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileText,
  Info,
  RotateCcw,
  Route,
  User,
  XCircle,
} from "lucide-react";
import type { VehicleLicenceDecision } from "@/api/transport/types";
import useGetVehicleLicence from "@/api/transport/use-get-vehicle-licence";
import { vehicleLicencePdfUrl } from "@/api/transport/urls";
import DescriptionText from "@/components/declaration/description-text";
import PaymentStatusBadge from "@/components/payment/payment-status-badge";
import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/status-badge";
import useAccess from "@/hooks/use-access";
import { getBlobErrorMessage } from "@/lib/api-error";
import { downloadFile } from "@/lib/download-utils";
import { cn } from "@/lib/utils";
import {
  categoryLabel,
  formatDay,
  expiryState,
  licenceActions,
  MINISTRY,
  SERVICE_NAME,
} from "@/lib/vehicle-licence";
import DecisionDialog from "./components/decision-dialog";
import ExpiryBadge from "./components/expiry-badge";
import LicenceDocuments from "./components/licence-documents";
import LicenceNotFound from "./components/licence-not-found";

type Row = [string, React.ReactNode];

function Section({
  title,
  icon: Icon,
  rows,
  children,
}: {
  title: string;
  icon: typeof User;
  rows?: Row[];
  children?: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-900">
        <Icon size={18} className="text-green-700" />
        {title}
      </h2>
      {rows && (
        <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
          {rows.map(([label, value]) => (
            <div key={label}>
              <dt className="text-slate-500">{label}</dt>
              <dd className="break-words font-medium text-slate-900">
                {value === undefined || value === null || value === ""
                  ? "—"
                  : value}
              </dd>
            </div>
          ))}
        </dl>
      )}
      {children}
    </section>
  );
}

/** One licence: every field, its documents and the actions open to this user. */
export default function VehicleLicenceDetailsPage() {
  const id = Number(useParams().id) || undefined;
  const { data: licence, isLoading, error } = useGetVehicleLicence(id);
  const { can, isSuperAdmin } = useAccess();
  const [decision, setDecision] = useState<VehicleLicenceDecision | null>(null);
  const [downloading, setDownloading] = useState(false);
  /** 403: the licence was suspended or revoked. */
  const [blocked, setBlocked] = useState("");

  if (isLoading) {
    return (
      <p className="p-10 text-center text-slate-500">Loading the licence…</p>
    );
  }
  if (error || !licence) return <LicenceNotFound error={error} />;

  const isStaff = can("INSP_R");
  const email = localStorage.getItem("email")?.toLowerCase();
  const isOwnerView =
    !isStaff || (!!email && licence.ownerEmail?.toLowerCase() === email);
  const actions = licenceActions(licence, {
    canWrite: can("TRN_W"),
    isOfficer: can("INSP_W", "INSP_A"),
    canReject: can("TRN_A"),
    isSuperAdmin,
    isOwnerView,
  });
  const expiry = expiryState(licence);

  const download = async () => {
    setDownloading(true);
    try {
      await downloadFile(vehicleLicencePdfUrl(licence.id), {
        fileName: "vehicle-licence.pdf",
      });
    } catch (err: any) {
      const message = await getBlobErrorMessage(
        err,
        "The licence could not be downloaded.",
      );
      if (err?.response?.status === 403) setBlocked(message);
      else toast.error(message);
    } finally {
      setDownloading(false);
    }
  };

  const decisions = actions.review || actions.reject || actions.approve;

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <Link
        to={isStaff && !isOwnerView ? "/vehicle-licences" : "/vehicle-licence"}
        className="flex items-center text-blue-600 hover:text-blue-800"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to {isStaff && !isOwnerView ? "all licences" : "my licences"}
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">
            {SERVICE_NAME} · {MINISTRY}
          </p>
          <h1 className="font-mono text-3xl font-bold text-slate-900">
            {licence.plateNumber}
          </h1>
          <p className="text-slate-600">
            {[licence.make, licence.model].filter(Boolean).join(" ")} ·{" "}
            {categoryLabel(licence.vehicleCategory)}
            {licence.licenceNumber && (
              <>
                {" "}
                · Licence{" "}
                <span className="font-mono font-semibold">
                  {licence.licenceNumber}
                </span>
              </>
            )}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={licence.status} />
          <PaymentStatusBadge status={licence.isPayed ? "PAID" : "UNPAID"} />
          <ExpiryBadge licence={licence} />
        </div>
      </header>

      {licence.status === "REJECTED" && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <p className="font-semibold">This application was rejected.</p>
          <p className="mt-1 whitespace-pre-line break-words">
            Reason: {licence.comment || "No reason was given."}
          </p>
        </div>
      )}
      {expiry && (
        <div
          className={cn(
            "rounded-lg border p-4 text-sm",
            expiry === "expired"
              ? "border-red-200 bg-red-50 text-red-800"
              : "border-amber-200 bg-amber-50 text-amber-900",
          )}
        >
          {expiry === "expired"
            ? `This licence expired on ${formatDay(licence.expiresAt)}. Renew it to keep operating.`
            : `This licence expires on ${formatDay(licence.expiresAt)}. Renew it before then.`}
        </div>
      )}

      {/* Owner actions */}
      <div className="flex flex-wrap items-center gap-3">
        {actions.pay && (
          <Link to="/tracking">
            <Button
              type="button"
              className="bg-green-600 text-white hover:bg-green-700"
              label="Pay from My Applications"
            />
          </Link>
        )}
        {actions.download &&
          (blocked ? (
            <p className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
              <Ban size={16} />
              {blocked}
            </p>
          ) : (
            <Button
              type="button"
              variant="outline"
              label="Download licence"
              icon={Download}
              onClick={download}
              isLoading={downloading}
              disabled={downloading}
            />
          ))}
        {actions.renew && (
          <Link to={`/vehicle-licence/renew/${licence.id}`}>
            <Button
              type="button"
              variant={actions.renewUrgent ? "destructive" : "outline"}
              label={actions.renewUrgent ? "Renew now" : "Renew"}
              icon={RotateCcw}
            />
          </Link>
        )}
        {actions.applyAgain && (
          <Link to={`/vehicle-licence/apply?from=${licence.id}`}>
            <Button
              type="button"
              className="bg-green-600 text-white hover:bg-green-700"
              label="Apply again"
            />
          </Link>
        )}
      </div>
      {actions.pay && (
        <p className="-mt-3 text-sm text-slate-500">
          This application is waiting for its fee. Pay it from My Applications;
          the review starts once it is paid.
        </p>
      )}

      {/* Staff decisions */}
      {decisions && (
        <section className="rounded-xl border border-blue-200 bg-blue-50 p-5">
          <h2 className="mb-1 font-semibold text-slate-900">Decision</h2>
          <p className="mb-3 text-sm text-slate-600">
            Read the details and documents below first. Officers mark it as
            reviewed; a super admin gives final approval.
          </p>
          <div className="flex flex-wrap gap-3">
            {actions.review && (
              <Button
                type="button"
                label="Mark as reviewed"
                icon={ClipboardCheck}
                onClick={() => setDecision("review")}
              />
            )}
            {actions.approve && (
              <Button
                type="button"
                className="bg-green-600 text-white hover:bg-green-700"
                label="Approve"
                icon={CheckCircle2}
                onClick={() => setDecision("approve")}
              />
            )}
            {actions.reject && (
              <Button
                type="button"
                variant="destructive"
                label="Reject"
                icon={XCircle}
                onClick={() => setDecision("reject")}
              />
            )}
          </div>
        </section>
      )}

      <Section
        title="Owner"
        icon={User}
        rows={[
          ["Name", licence.ownerName],
          ["Phone", licence.ownerPhone],
          ["Email", licence.ownerEmail],
          ["Address", licence.ownerAddress],
          ["Local government area", licence.localGovernment],
          ["Ward", licence.ward],
        ]}
      />
      <Section
        title="Vehicle"
        icon={Car}
        rows={[
          ["Category", categoryLabel(licence.vehicleCategory)],
          ["Plate number", licence.plateNumber],
          ["Chassis number", licence.chassisNumber],
          ["Engine number", licence.engineNumber],
          ["Make", licence.make],
          ["Model", licence.model],
          ["Year of manufacture", licence.yearOfManufacture],
          ["Colour", licence.colour],
          ["Seating capacity", licence.seatingCapacity],
        ]}
      />
      <Section
        title="Operation"
        icon={Route}
        rows={[
          ["Route", licence.route],
          ["Motor park", licence.motorPark],
          ["Union or association", licence.unionName],
        ]}
      />
      <Section
        title="Status and dates"
        icon={Info}
        rows={[
          ["Status", licence.status.replace(/_/g, " ")],
          [
            licence.status === "REJECTED" ? "Reason" : "Last comment",
            licence.comment && (
              <span className="whitespace-pre-line">{licence.comment}</span>
            ),
          ],
          ["Applied", formatDay(licence.applicationDate ?? licence.createdAt)],
          ["Approved", formatDay(licence.approvalDate)],
          ["Rejected", formatDay(licence.rejectionDate)],
          ["Renewed", formatDay(licence.renewedAt)],
          ["Expires", formatDay(licence.expiresAt)],
        ]}
      >
        <div className="mt-4 border-t pt-4">
          <p className="mb-1 text-sm text-slate-500">
            What the applicant is applying for
          </p>
          <DescriptionText value={licence.description} />
        </div>
      </Section>
      <Section title="Documents" icon={FileText}>
        <LicenceDocuments
          licenceId={licence.id}
          documents={licence.documents ?? []}
        />
      </Section>

      <DecisionDialog
        licence={licence}
        decision={decision}
        onClose={() => setDecision(null)}
      />
    </div>
  );
}
