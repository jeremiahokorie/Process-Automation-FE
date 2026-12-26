import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { SubmitHandler, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  AlertCircle,
  ArrowLeft,
  Car,
  FileText,
  Files,
  Route,
} from "lucide-react";
import useGetDeclaration from "@/api/declaration/use-get-declaration";
import useGetVehicleLicence from "@/api/transport/use-get-vehicle-licence";
import useSubmitVehicleLicence from "@/api/transport/use-submit-vehicle-licence";
import ApplicationDeclaration from "@/components/declaration/application-declaration";
import ApplicationFee from "@/components/payment/application-fee";
import { Button } from "@/components/ui/button";
import TextField from "@/components/ui/forms/floating-input";
import useGoToPayment from "@/hooks/use-go-to-payment";
import { getErrorMessage } from "@/lib/api-error";
import { DECLARATION_DEFAULTS, showDeclarationError } from "@/lib/declaration";
import {
  categoryLabel,
  formatDay,
  DOCUMENT_FIELDS,
  DOCUMENT_IDS,
  SERVICE_NAME,
  serverErrorFields,
  toMultipart,
  withoutBlanks,
} from "@/lib/vehicle-licence";
import {
  VehicleLicenceRenewalInputs,
  VehicleLicenceRenewalSchema,
} from "@/validations/vehicle-licence-schema";
import DocumentInput from "./components/document-input";
import ExpiryBadge from "./components/expiry-badge";
import FormSection from "./components/form-section";
import LicenceNotFound from "./components/licence-not-found";

const REQUIRED = DOCUMENT_FIELDS.filter((field) => field.requiredToRenew);
const OTHERS = DOCUMENT_FIELDS.filter((field) => !field.requiredToRenew);

/** Renew an approved licence for another year. */
export default function RenewVehicleLicencePage() {
  const id = Number(useParams().id) || undefined;
  const { data: licence, isLoading, error } = useGetVehicleLicence(id);
  const goToPayment = useGoToPayment();
  const { mutate, isPending } = useSubmitVehicleLicence();
  const { isSuccess: declarationReady } = useGetDeclaration();
  const [refusal, setRefusal] = useState("");

  const { control, handleSubmit, reset, setError } =
    useForm<VehicleLicenceRenewalInputs>({
      resolver: zodResolver(VehicleLicenceRenewalSchema),
      defaultValues: {
        route: "",
        motorPark: "",
        unionName: "",
        ...DECLARATION_DEFAULTS,
      },
    });

  useEffect(() => {
    if (!licence) return;
    // A renewal has its own description, never the original one.
    reset({
      route: licence.route ?? "",
      motorPark: licence.motorPark ?? "",
      unionName: licence.unionName ?? "",
      ...DECLARATION_DEFAULTS,
    });
  }, [licence, reset]);

  if (isLoading) {
    return (
      <p className="p-10 text-center text-slate-500">Loading the licence…</p>
    );
  }
  if (error || !licence) return <LicenceNotFound error={error} />;

  const back = (
    <Link
      to={`/vehicle-licence/${licence.id}`}
      className="mb-4 flex items-center text-blue-600 hover:text-blue-800"
    >
      <ArrowLeft className="mr-2 h-4 w-4" />
      Back to the licence
    </Link>
  );

  if (licence.status !== "APPROVED") {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        {back}
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-6 text-amber-900">
          <p className="font-semibold">
            Only an approved licence can be renewed
          </p>
          <p className="mt-1 text-sm">
            This licence is {licence.status.replace(/_/g, " ").toLowerCase()}.
          </p>
        </div>
      </div>
    );
  }

  const submit: SubmitHandler<VehicleLicenceRenewalInputs> = (values) => {
    setRefusal("");
    const files = Object.fromEntries(
      DOCUMENT_IDS.map((doc) => [doc, values[doc]]),
    );
    const data = withoutBlanks({
      route: values.route,
      motorPark: values.motorPark,
      unionName: values.unionName,
      description: values.description,
      declarationAccepted: values.declarationAccepted,
    });
    mutate(
      { formData: toMultipart(data, files), renewId: licence.id },
      {
        onSuccess: (body) => {
          toast.success(`${SERVICE_NAME} renewal`, {
            description: body?.message || "Your renewal was submitted.",
          });
          goToPayment(body);
        },
        onError: (err: any) => {
          const message = getErrorMessage(err);
          toast.error(message);
          if (showDeclarationError(err, setError)) return;
          if (err?.response?.status === 400) {
            serverErrorFields(message).forEach((field, index) =>
              setError(
                field as keyof VehicleLicenceRenewalInputs,
                { type: "server", message },
                { shouldFocus: index === 0 },
              ),
            );
          }
          setRefusal(message);
        },
      },
    );
  };

  const vehicle: [string, string | number | undefined][] = [
    ["Plate number", licence.plateNumber],
    ["Licence number", licence.licenceNumber ?? undefined],
    ["Category", categoryLabel(licence.vehicleCategory)],
    ["Make and model", [licence.make, licence.model].filter(Boolean).join(" ")],
    ["Year of manufacture", licence.yearOfManufacture],
    ["Owner", licence.ownerName],
    ["Expires", formatDay(licence.expiresAt)],
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="mx-auto max-w-4xl px-4">
        {back}
        <h1 className="text-3xl font-bold text-gray-900">Renew your licence</h1>
        <p className="mb-6 text-gray-600">
          Renew the {SERVICE_NAME.toLowerCase()} for another year. Upload a new
          insurance certificate and roadworthiness certificate.
        </p>

        <form onSubmit={handleSubmit(submit)} className="space-y-6" noValidate>
          <FormSection title="Vehicle" icon={Car}>
            <div className="flex flex-wrap items-center gap-2">
              <ExpiryBadge licence={licence} />
            </div>
            <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 md:grid-cols-3">
              {vehicle.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-slate-500">{label}</dt>
                  <dd className="break-words font-medium text-slate-900">
                    {value || "—"}
                  </dd>
                </div>
              ))}
            </dl>
          </FormSection>

          <FormSection
            title="Operation"
            icon={Route}
            description="Change these if they have changed. A blank field keeps what is on record."
          >
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <TextField label="Route" name="route" control={control} />
              <TextField
                label="Motor park"
                name="motorPark"
                control={control}
              />
              <TextField
                label="Union or association"
                name="unionName"
                control={control}
              />
            </div>
          </FormSection>

          <FormSection
            title="New certificates"
            icon={FileText}
            description="PDF, JPG or PNG, 1 MB or smaller each."
          >
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {REQUIRED.map((field) => (
                <DocumentInput
                  key={field.id}
                  control={control}
                  name={field.id}
                  label={field.label}
                  required
                />
              ))}
            </div>
          </FormSection>

          <FormSection
            title="Update other documents"
            icon={Files}
            description="Optional. A file you choose replaces the one on record."
          >
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {OTHERS.map((field) => (
                <DocumentInput
                  key={field.id}
                  control={control}
                  name={field.id}
                  label={field.label}
                  required={false}
                  hint="Replaces the one on record"
                />
              ))}
            </div>
          </FormSection>

          <ApplicationFee serviceType="TRANSPORT_VEHICLE_LICENCE_RENEWAL" />

          <ApplicationDeclaration control={control} />

          {refusal && (
            <div
              role="alert"
              className="flex gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <p className="break-words">{refusal}</p>
            </div>
          )}

          <Button
            className="w-full bg-green-600 text-white hover:bg-green-700"
            type="submit"
            label="Submit renewal"
            isLoading={isPending}
            disabled={isPending || !declarationReady}
          />
        </form>
      </div>
    </div>
  );
}
