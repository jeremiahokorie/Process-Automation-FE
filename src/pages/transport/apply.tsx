import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { SubmitHandler, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  AlertCircle,
  ArrowLeft,
  Car,
  FileText,
  Route,
  User,
} from "lucide-react";
import useGetDeclaration from "@/api/declaration/use-get-declaration";
import type { VehicleLicence } from "@/api/transport/types";
import useGetVehicleLicence from "@/api/transport/use-get-vehicle-licence";
import useSubmitVehicleLicence from "@/api/transport/use-submit-vehicle-licence";
import ApplicationDeclaration from "@/components/declaration/application-declaration";
import LocationFields from "@/components/location/location-fields";
import ApplicationFee from "@/components/payment/application-fee";
import { Button } from "@/components/ui/button";
import TextField from "@/components/ui/forms/floating-input";
import FloatingSelectField from "@/components/ui/forms/floating-select-field";
import useGoToPayment from "@/hooks/use-go-to-payment";
import { getErrorMessage } from "@/lib/api-error";
import { DECLARATION_DEFAULTS, showDeclarationError } from "@/lib/declaration";
import { isLocationError } from "@/lib/location";
import {
  DOCUMENT_FIELDS,
  DOCUMENT_IDS,
  isAlreadyLicensed,
  MAX_FILE_BYTES,
  MINISTRY,
  maxYear,
  MIN_YEAR,
  normalisePlate,
  SERVICE_NAME,
  serverErrorFields,
  toMultipart,
  VEHICLE_CATEGORIES,
  withoutBlanks,
} from "@/lib/vehicle-licence";
import {
  VehicleLicenceInputs,
  VehicleLicenceSchema,
} from "@/validations/vehicle-licence-schema";
import DocumentInput from "./components/document-input";
import FormSection from "./components/form-section";

const EMPTY: VehicleLicenceInputs = {
  ownerName: "",
  ownerPhone: "",
  ownerEmail: "",
  ownerAddress: "",
  localGovernmentId: "",
  wardId: "",
  vehicleCategory: "",
  plateNumber: "",
  chassisNumber: "",
  engineNumber: "",
  make: "",
  model: "",
  yearOfManufacture: "",
  colour: "",
  seatingCapacity: "",
  route: "",
  motorPark: "",
  unionName: "",
  ...DECLARATION_DEFAULTS,
};

/** A rejected licence's details, to apply again. Documents are sent again. */
const fromLicence = (licence: VehicleLicence): VehicleLicenceInputs => ({
  ...EMPTY,
  ownerName: licence.ownerName ?? "",
  ownerPhone: licence.ownerPhone ?? "",
  ownerEmail: licence.ownerEmail ?? "",
  ownerAddress: licence.ownerAddress ?? "",
  localGovernmentId: licence.localGovernmentId ?? "",
  wardId: licence.wardId ?? "",
  vehicleCategory: licence.vehicleCategory ?? "",
  plateNumber: licence.plateNumber ?? "",
  chassisNumber: licence.chassisNumber ?? "",
  engineNumber: licence.engineNumber ?? "",
  make: licence.make ?? "",
  model: licence.model ?? "",
  yearOfManufacture: licence.yearOfManufacture ?? "",
  colour: licence.colour ?? "",
  seatingCapacity: licence.seatingCapacity ?? "",
  route: licence.route ?? "",
  motorPark: licence.motorPark ?? "",
  unionName: licence.unionName ?? "",
});

interface Refusal {
  message: string;
  /** A 409: the plate is already on record. */
  conflict?: boolean;
  plate?: string;
}

/** Apply for a commercial vehicle licence, or apply again after a rejection (`?from=<id>`). */
export default function ApplyVehicleLicencePage() {
  const [searchParams] = useSearchParams();
  const fromId = Number(searchParams.get("from")) || undefined;
  const previous = useGetVehicleLicence(fromId);
  const reapplying = previous.data?.status === "REJECTED";

  const goToPayment = useGoToPayment();
  const { mutate, isPending } = useSubmitVehicleLicence();
  const { isSuccess: declarationReady } = useGetDeclaration();
  const [refusal, setRefusal] = useState<Refusal | null>(null);
  const [locationError, setLocationError] = useState("");

  const { control, handleSubmit, reset, setError } =
    useForm<VehicleLicenceInputs>({
      resolver: zodResolver(VehicleLicenceSchema),
      defaultValues: EMPTY,
    });

  useEffect(() => {
    if (previous.data?.status === "REJECTED") reset(fromLicence(previous.data));
  }, [previous.data, reset]);

  const submit: SubmitHandler<VehicleLicenceInputs> = (values) => {
    setRefusal(null);
    setLocationError("");
    const files = Object.fromEntries(
      DOCUMENT_IDS.map((id) => [id, values[id]]),
    );
    const data = withoutBlanks({
      ownerName: values.ownerName,
      ownerPhone: values.ownerPhone,
      ownerEmail: values.ownerEmail,
      ownerAddress: values.ownerAddress,
      localGovernmentId: values.localGovernmentId,
      wardId: values.wardId,
      vehicleCategory: values.vehicleCategory,
      plateNumber: normalisePlate(values.plateNumber),
      chassisNumber: values.chassisNumber,
      engineNumber: values.engineNumber,
      make: values.make,
      model: values.model,
      // The schema has made these numbers.
      yearOfManufacture: values.yearOfManufacture as number,
      colour: values.colour,
      seatingCapacity: values.seatingCapacity as number | undefined,
      route: values.route,
      motorPark: values.motorPark,
      unionName: values.unionName,
      description: values.description,
      declarationAccepted: values.declarationAccepted,
    });

    mutate(
      { formData: toMultipart(data, files) },
      {
        onSuccess: (body) => {
          toast.success(SERVICE_NAME, {
            description: body?.message || "Your application was submitted.",
          });
          goToPayment(body);
        },
        onError: (err: any) => {
          // Nothing was saved: the form keeps every value and chosen file.
          const message = getErrorMessage(err);
          const status = err?.response?.status;
          toast.error(message);
          if (status === 409) {
            setRefusal({
              message,
              conflict: true,
              plate: normalisePlate(values.plateNumber),
            });
            setError("plateNumber", { type: "server", message });
            return;
          }
          if (showDeclarationError(err, setError)) return;
          if (status === 400) {
            const fields = serverErrorFields(message);
            fields.forEach((field, index) =>
              setError(
                field as keyof VehicleLicenceInputs,
                { type: "server", message },
                { shouldFocus: index === 0 },
              ),
            );
            if (!fields.length && isLocationError(message)) {
              setLocationError(message);
            }
          }
          setRefusal({ message });
        },
      },
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="mx-auto max-w-4xl px-4">
        <Link
          to="/vehicle-licence"
          className="mb-4 flex items-center text-blue-600 hover:text-blue-800"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Link>
        <h1 className="text-3xl font-bold text-gray-900">
          {reapplying ? "Apply again" : `${SERVICE_NAME} application`}
        </h1>
        <p className="mb-6 text-gray-600">
          {MINISTRY}. For a vehicle that carries passengers or goods for hire:
          taxi, bus, tricycle, truck and others.
        </p>
        {reapplying && (
          <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            <p className="font-semibold">
              Your earlier application for {previous.data?.plateNumber} was
              rejected.
            </p>
            {previous.data?.comment && (
              <p className="mt-1 whitespace-pre-line break-words">
                Reason: {previous.data.comment}
              </p>
            )}
            <p className="mt-1">
              Its details are filled in below. Correct what was wrong and upload
              the documents again.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit(submit)} className="space-y-6" noValidate>
          <FormSection step={1} title="Owner" icon={User}>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <TextField
                label="Owner's full name"
                name="ownerName"
                control={control}
              />
              <TextField
                label="Phone number"
                name="ownerPhone"
                type="tel"
                control={control}
              />
              <TextField
                label="Email address (optional)"
                name="ownerEmail"
                type="email"
                control={control}
              />
              <TextField
                label="Address"
                name="ownerAddress"
                control={control}
              />
              <LocationFields control={control} serverError={locationError} />
            </div>
          </FormSection>

          <FormSection step={2} title="Vehicle" icon={Car}>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <FloatingSelectField
                label="Vehicle category"
                name="vehicleCategory"
                control={control}
                options={VEHICLE_CATEGORIES}
                className="py-6"
              />
              <div>
                <TextField
                  label="Plate number"
                  name="plateNumber"
                  control={control}
                  readOnly={reapplying}
                  className={reapplying ? "bg-slate-100" : undefined}
                />
                {reapplying && (
                  <p className="mt-1 text-xs text-slate-500">
                    The plate number cannot change when you apply again.
                  </p>
                )}
              </div>
              <TextField
                label="Chassis number"
                name="chassisNumber"
                control={control}
              />
              <TextField
                label="Engine number"
                name="engineNumber"
                control={control}
              />
              <TextField
                label="Make (for example Toyota)"
                name="make"
                control={control}
              />
              <TextField
                label="Model (for example Hiace)"
                name="model"
                control={control}
              />
              <TextField
                label={`Year of manufacture (${MIN_YEAR} to ${maxYear()})`}
                name="yearOfManufacture"
                type="number"
                min={MIN_YEAR}
                max={maxYear()}
                control={control}
              />
              <TextField
                label="Colour (optional)"
                name="colour"
                control={control}
              />
              <TextField
                label="Seating capacity (optional, 1 to 100)"
                name="seatingCapacity"
                type="number"
                min={1}
                max={100}
                control={control}
              />
            </div>
          </FormSection>

          <FormSection
            step={3}
            title="Operation"
            icon={Route}
            description="Optional: where the vehicle works."
          >
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <TextField
                label="Route (for example Aba - Umuahia)"
                name="route"
                control={control}
              />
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
            step={4}
            title="Documents, description and declaration"
            icon={FileText}
            description={`Each document must be a PDF, JPG or PNG file of ${MAX_FILE_BYTES / 1024 / 1024} MB or smaller.`}
          >
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {DOCUMENT_FIELDS.map((field) => (
                <DocumentInput
                  key={field.id}
                  control={control}
                  name={field.id}
                  label={field.label}
                  required={field.requiredToApply}
                />
              ))}
            </div>
          </FormSection>

          <ApplicationFee serviceType="TRANSPORT_VEHICLE_LICENCE" />

          <ApplicationDeclaration control={control} />

          {refusal && <RefusalAlert refusal={refusal} />}

          <Button
            className="w-full bg-green-600 text-white hover:bg-green-700"
            type="submit"
            label={reapplying ? "Submit again" : "Submit application"}
            isLoading={isPending}
            disabled={isPending || !declarationReady}
          />
        </form>
      </div>
    </div>
  );
}

function RefusalAlert({ refusal }: { refusal: Refusal }) {
  return (
    <div
      role="alert"
      className="flex gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
    >
      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
      <div className="space-y-1">
        <p className="break-words">{refusal.message}</p>
        {refusal.conflict && refusal.plate && (
          <Link
            to={`/vehicle-licence?search=${encodeURIComponent(refusal.plate)}`}
            className="font-semibold underline"
          >
            {isAlreadyLicensed(refusal.message)
              ? "Find this licence to renew it"
              : "See your licences"}
          </Link>
        )}
        {!refusal.conflict && (
          <p>Nothing was saved. Correct the form and submit again.</p>
        )}
      </div>
    </div>
  );
}
