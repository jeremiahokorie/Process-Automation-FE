import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { ArrowLeft, IdCard, CheckCircle2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import useMutateApplyAbiaId from "@/api/abia-id/use-mutate-apply-abia-id";
import useGetMyAbiaIdApplications from "@/api/abia-id/use-get-my-abia-id-applications";
import AbsinVerification from "./components/AbsinVerification";
import { AbiaStateIdentificationApplyRequest } from "@/api/abia-id/types";
import useGetLocalGovernments from "@/api/lga/use-get-local-governments";
import useGetLgaWards from "@/api/lga/use-get-lga-wards";
import { Button } from "@/components/ui/button";
import { DatePickerField } from "@/components/ui/forms";
import TextField from "@/components/ui/forms/floating-input";
import FloatingSelectField from "@/components/ui/forms/floating-select-field";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AbiaIdApplicationInputs,
  AbiaIdApplicationSchema,
} from "@/validations/abia-id-schema";
import ApplicationDeclaration from "@/components/declaration/application-declaration";
import useGetDeclaration from "@/api/declaration/use-get-declaration";
import { DECLARATION_DEFAULTS, showDeclarationError } from "@/lib/declaration";

const ApplyAbiaIdPage = () => {
  const { mutateAsync, isPending } = useMutateApplyAbiaId();
  const [generatedAbiaId, setGeneratedAbiaId] = useState("");
  const { data: applications = [] } = useGetMyAbiaIdApplications();

  const existingId = applications[0]?.abiaIdNumber;

  const profile = useMemo(
    () => ({
      firstName: localStorage.getItem("firstName") || "-",
      lastName: localStorage.getItem("lastName") || "-",
      email: localStorage.getItem("email") || "-",
      phone: localStorage.getItem("phone") || "-",
      stateOfOrigin: "Abia State",
    }),
    [],
  );

  const { isSuccess: declarationReady } = useGetDeclaration();
  const { control, handleSubmit, watch, setValue, setError } =
    useForm<AbiaIdApplicationInputs>({
      resolver: zodResolver(AbiaIdApplicationSchema),
      mode: "all",
      defaultValues: {
        address: "",
        lgaId: "",
        wardId: "",
        dateOfBirth: "",
        nin: "",
        ...DECLARATION_DEFAULTS,
      },
    });

  const selectedLgaId = watch("lgaId");
  const { data: lgas = [] } = useGetLocalGovernments();
  const { data: wards = [] } = useGetLgaWards(selectedLgaId);

  useEffect(() => {
    setValue("wardId", "");
  }, [selectedLgaId, setValue]);

  const onSubmit = async (values: AbiaIdApplicationInputs) => {
    const payload: AbiaStateIdentificationApplyRequest = {
      address: values.address,
      lgaId: values.lgaId,
      wardId: values.wardId,
      dateOfBirth: format(new Date(values.dateOfBirth), "yyyy-MM-dd"),
      nin: values.nin,
      description: values.description,
      declarationAccepted: values.declarationAccepted,
    };

    try {
      const res = await mutateAsync(payload);
      const abiaIdNumber =
        res?.data?.data?.abiaIdNumber || res?.data?.abiaIdNumber || "";
      setGeneratedAbiaId(abiaIdNumber);
      toast.success("Application submitted successfully");
    } catch (err: any) {
      showDeclarationError(err, setError);
      const message =
        err?.response?.data?.message || "Failed to submit Abia ID application";
      toast.error(message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <Link
          to="/dashboard"
          className="inline-flex items-center text-blue-600 hover:text-blue-800 mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Link>

        <div className="mb-8">
          <AbsinVerification />
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-green-700">
              <IdCard className="h-5 w-5 mr-2" />
              Apply for WAP Identification Number
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {existingId ? (
              <div className="flex flex-col items-center justify-center py-10 text-center space-y-4">
                <div className="p-3 bg-green-100 rounded-full">
                  <CheckCircle2 className="h-12 w-12 text-green-600" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">
                    Identification Number Issued
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    You have already applied and been issued an Abia State
                    Identification Number.
                  </p>
                </div>
                <div className="px-6 py-3 bg-green-600 text-white text-2xl font-mono font-bold rounded-lg shadow-md">
                  {existingId}
                </div>
                <p className="text-xs text-gray-400">
                  This is your unique identification number for Abia State.
                </p>
              </div>
            ) : (
              <>
                <p className="text-sm text-gray-600">
                  Complete the required details to apply for Abia State
                  Identification Number.
                </p>

                <div className="rounded-md border bg-gray-50 p-4">
                  <p className="text-sm font-semibold text-gray-700 mb-3">
                    Profile Preview
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-gray-500">First Name:</span>{" "}
                      <span className="text-gray-800">{profile.firstName}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Last Name:</span>{" "}
                      <span className="text-gray-800">{profile.lastName}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Email:</span>{" "}
                      <span className="text-gray-800">{profile.email}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Phone:</span>{" "}
                      <span className="text-gray-800">{profile.phone}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">State of Origin:</span>{" "}
                      <span className="text-gray-800">
                        {profile.stateOfOrigin}
                      </span>
                    </div>
                  </div>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <TextField
                        label="Address"
                        name="address"
                        control={control}
                        placeholder="Enter address"
                        className="text-black"
                      />
                    </div>

                    <FloatingSelectField
                      label="Local Government Area"
                      name="lgaId"
                      control={control}
                      options={lgas}
                      optionLabel="name"
                      optionValue="id"
                    />

                    <FloatingSelectField
                      label="Ward"
                      name="wardId"
                      control={control}
                      options={wards}
                      optionLabel="name"
                      optionValue="id"
                      disabled={!selectedLgaId}
                    />

                    <DatePickerField
                      name="dateOfBirth"
                      label="Date of Birth"
                      allowSameDay
                      control={control}
                      dateFormat="do MMMM, yyyy"
                    />

                    <br />
                    <br />
                    <TextField
                      name="nin"
                      label="NIN"
                      control={control}
                      placeholder="Enter 11-digit NIN"
                      className="text-black"
                    />
                  </div>

                  <ApplicationDeclaration control={control} />

                  <Button
                    type="submit"
                    label="Submit Application"
                    isLoading={isPending}
                    className="w-full text-white bg-green-600 hover:bg-green-700"
                    disabled={
                      isPending ||
                      !selectedLgaId ||
                      !watch("wardId") ||
                      !declarationReady
                    }
                  />
                </form>
              </>
            )}

            {generatedAbiaId ? (
              <div className="rounded-md border border-green-200 bg-green-50 p-4">
                <p className="text-sm text-green-800">
                  Your Abia ID application was submitted successfully.
                </p>
                <p className="text-base font-semibold text-green-900 mt-1">
                  Abia ID Number: {generatedAbiaId}
                </p>
              </div>
            ) : null}

            <div className="text-center">
              <Link
                to="/services/abia-id/my-applications"
                className="text-sm text-blue-600 hover:text-blue-800"
              >
                View My Abia ID Applications
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ApplyAbiaIdPage;
