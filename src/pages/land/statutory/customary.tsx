import {
  ArrowLeft,
  FileText,
  User,
  MapPin,
  Building,
  Mail,
  DollarSign,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { DatePickerField, SelectField, TextField } from "@/components/ui/forms";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Countries,
  Gender,
  IsPayedCustomary,
  LandAcquisitionMode,
  MaritalStatus,
  Occupations,
  TITLE,
  ApprovalStatus,
} from "@/lib/constants";
import { format } from "date-fns";
import {
  CustomaryAllocationFormData,
  CustomaryAllocationFormSchema,
} from "@/validations/customary-application-schem";
import {
  CustomaryFileInputs,
  CustomaryFileSchema,
} from "@/validations/customary-file-schema";
import useMutateCustomary from "@/api/land/use-mutate-customary";
import { RequestMethod } from "@/types/enum";
import { toast } from "sonner";
import CustomaryFile from "./customary-file";
import { useState } from "react";
import { getBlobErrorMessage } from "@/lib/api-error";
import { downloadFile } from "@/lib/download-utils";
import ApplicationFee from "@/components/payment/application-fee";
import useGoToPayment from "@/hooks/use-go-to-payment";
import { getErrorMessage } from "@/lib/api-error";
import ApplicationDeclaration from "@/components/declaration/application-declaration";
import useGetDeclaration from "@/api/declaration/use-get-declaration";
import { DECLARATION_DEFAULTS, showDeclarationError } from "@/lib/declaration";
import { declarationFields } from "@/validations/declaration-schema";
import type { DeclarationValues } from "@/lib/declaration";

const Customary = () => {
  const goToPayment = useGoToPayment();
  const [dataRes, setDataRes] = useState({});

  const combinedSchema = z.object({
    ...CustomaryAllocationFormSchema.shape,
    ...CustomaryFileSchema.shape,
    // Sent inside the JSON `data` part.
    ...declarationFields,
  });

  const {
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<
    CustomaryAllocationFormData & CustomaryFileInputs & DeclarationValues
  >({
    resolver: zodResolver(combinedSchema),
    defaultValues: { ...DECLARATION_DEFAULTS },
  });
  const { isSuccess: declarationReady } = useGetDeclaration();

  const { mutateAsync: mutateRegCustomary, isPending } = useMutateCustomary();

  const handleDownloadCofO = async (id: string) => {
    try {
      await downloadFile(`/api/lands/certificate-of-occupancy/${id}/download`, {
        fileName: `CofO_Certificate_${id}.pdf`,
      });
    } catch (error) {
      toast.error("Download failed", {
        description: await getBlobErrorMessage(
          error,
          "Certificate has not been issued yet or an error occurred.",
        ),
      });
    }
  };

  const processForm = (data: any) => {
    console.log("Customary", data);
    const formattedData = {
      ...data,
      applicationDate: format(data.applicationDate, "yyyy-MM-dd"),
      dateOfBirth: format(data.dateOfBirth, "yyyy-MM-dd"),
      communityConsentDate: format(data.communityConsentDate, "yyyy-MM-dd"),
      declarationDate: format(data.declarationDate, "yyyy-MM-dd"),
      registrationDate: format(data.registrationDate, "yyyy-MM-dd"),
    };

    // Remove files from the data object to avoid sending them as JSON

    const {
      passportPhoto,
      taxClearance,
      affidavit,
      communityConsentLetter,
      developmentSketch,
      ...jsonPayload
    } = formattedData;

    const unifiedFormData = new FormData();
    const jsonBlob = new Blob([JSON.stringify(jsonPayload)], {
      type: "application/json",
    });
    unifiedFormData.append("data", jsonBlob);

    // Append files
    const filesMap = {
      passportPhoto,
      taxClearance,
      affidavit,
      communityConsentLetter,
      developmentSketch,
    };

    Object.entries(filesMap).forEach(([key, file]) => {
      if (file instanceof File) {
        unifiedFormData.append(key, file);
      }
    });

    mutateRegCustomary(
      {
        requestMethod: RequestMethod.POST,
        formData: unifiedFormData,
      },
      {
        onSuccess: (res) => {
          setDataRes(res.data);
          toast.success("Customary", {
            description: res?.data?.message,
          });
          reset();
          goToPayment(res?.data);
        },
        onError: (err: any) => {
          showDeclarationError(err, setError);
          toast.error(getErrorMessage(err));
        },
      },
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Link
            to="/apply-land"
            className="flex items-center text-blue-600 hover:text-blue-800 mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">
            Land Customary Application
          </h1>
          <p className="text-gray-600">
            Complete your land customary application form
          </p>
        </div>
        <form
          onSubmit={handleSubmit(processForm, (errors) => {
            console.log("Form Validation Errors:", errors);
            toast.error("Please check the form for errors", {
              description: "Some required fields are missing or invalid.",
            });
          })}
          className="space-y-6"
        >
          <div className="space-y-8">
            {/* Application Details */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-green-600">
                  <FileText className="h-6 w-6 mr-2" />
                  Application Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <DatePickerField
                      name="applicationDate"
                      label="Date of Application"
                      allowSameDay
                      control={control}
                      errors={errors}
                      dateFormat="do MMMM, yyyy"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Personal Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-blue-600">
                  <User className="h-6 w-6 mr-2" />
                  Personal Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <SelectField
                      label="Title"
                      name="applicantTitle"
                      options={TITLE}
                      control={control}
                    />
                  </div>
                  <div>
                    <TextField
                      label="First Name"
                      name="firstName"
                      control={control}
                      // icon={<Mail size={18} />}
                      iconPosition="left"
                      placeholder="Enter first name"
                      className="text-black"
                    />
                  </div>
                  <div>
                    <TextField
                      label="Last Name"
                      name="lastName"
                      control={control}
                      // icon={<Mail size={18} />}
                      iconPosition="left"
                      placeholder="Enter Last name"
                      className="text-black"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <DatePickerField
                      name="dateOfBirth"
                      label="Date of Birth"
                      allowSameDay
                      control={control}
                      errors={errors}
                      // showYear={false}
                      dateFormat="do MMMM, yyyy"
                    />
                  </div>
                  <div>
                    <TextField
                      label="Place Of Birth"
                      name="placeOfBirth"
                      control={control}
                      // icon={<Mail size={18} />}
                      iconPosition="left"
                      placeholder="Enter place Of Birth"
                      className="text-black"
                    />
                  </div>
                  <div>
                    <TextField
                      label="State Of Origin"
                      name="stateOfOrigin"
                      control={control}
                      // icon={<Mail size={18} />}
                      iconPosition="left"
                      placeholder="Enter state Of Origin"
                      className="text-black"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <SelectField
                      label="Nationality"
                      name="nationality"
                      options={Countries}
                      control={control}
                      placeholder="Enter Nationality"
                    />
                  </div>
                  <div>
                    <SelectField
                      label="Gender"
                      name="gender"
                      options={Gender}
                      control={control}
                    />
                  </div>
                  <div>
                    <SelectField
                      label="Marital Status"
                      name="maritalStatus"
                      options={MaritalStatus}
                      control={control}
                    />
                  </div>
                  <div>
                    <SelectField
                      label="Occupation"
                      name="occupation"
                      options={Occupations}
                      placeholder="Enter occupation"
                      control={control}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Contact Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-green-600">
                  <MapPin className="h-6 w-6 mr-2" />
                  Contact Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <TextField
                    label="Home Address"
                    name="homeAddress"
                    control={control}
                    //   icon={<Mail size={18} />}
                    iconPosition="left"
                    placeholder="Enter complete home Address"
                    className="text-black"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <TextField
                      label="Town Or Area"
                      name="townOrArea"
                      control={control}
                      // icon={<Mail size={18} />}
                      iconPosition="left"
                      placeholder="Enter town or area"
                      className="text-black"
                    />
                  </div>
                  <div>
                    <TextField
                      label="Local Government Area"
                      name="lga"
                      control={control}
                      // icon={<Mail size={18} />}
                      iconPosition="left"
                      placeholder="Enter LGA"
                      className="text-black"
                    />
                  </div>
                  <div>
                    <TextField
                      label="Phone Number"
                      name="phoneNumber"
                      control={control}
                      // icon={<Mail size={18} />}
                      iconPosition="left"
                      placeholder="Enter telephone Number"
                      className="text-black"
                    />
                  </div>
                </div>
                <div>
                  <TextField
                    label="Email Address"
                    name="email"
                    control={control}
                    icon={<Mail size={18} />}
                    iconPosition="left"
                    placeholder="Enter your email"
                    className="text-black"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Employee Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-blue-600">
                  <MapPin className="h-6 w-6 mr-2" />
                  Employer Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <TextField
                      label="Employer Name"
                      name="employerName"
                      control={control}
                      iconPosition="left"
                      placeholder="Enter employer name"
                      className="text-black"
                    />
                  </div>
                  <div>
                    <TextField
                      label="Office Address"
                      name="officeAddress"
                      control={control}
                      iconPosition="left"
                      placeholder="Enter office address"
                      className="text-black"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Representative Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-green-600">
                  <MapPin className="h-6 w-6 mr-2" />
                  Representative Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <TextField
                      label="Representative Name"
                      name="representativeName"
                      control={control}
                      iconPosition="left"
                      placeholder="Enter name"
                      className="text-black"
                    />
                  </div>
                  <div>
                    <TextField
                      label="Representative Email Address"
                      name="representativeEmail"
                      control={control}
                      icon={<Mail size={18} />}
                      iconPosition="left"
                      placeholder="Enter representative email"
                      className="text-black"
                    />
                  </div>

                  <div>
                    <TextField
                      label="Phone Number"
                      name="representativePhone"
                      control={control}
                      //   icon={<Mail size={18} />}
                      iconPosition="left"
                      placeholder="Enter phone Number"
                      className="text-black"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-cols-2 gap-4">
                  <div>
                    <TextField
                      label="Representative Address"
                      name="representativeAddress"
                      control={control}
                      iconPosition="left"
                      placeholder="Enter address"
                      className="text-black"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Company Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-blue-600">
                  <MapPin className="h-6 w-6 mr-2" />
                  Company Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <TextField
                      label="Company Name"
                      name="companyName"
                      control={control}
                      iconPosition="left"
                      placeholder="Enter company name"
                      className="text-black"
                    />
                  </div>
                  <div>
                    <TextField
                      label="Company Type"
                      name="companyType"
                      control={control}
                      iconPosition="left"
                      placeholder="Enter company type"
                      className="text-black"
                    />
                  </div>
                  <div>
                    <TextField
                      label="Contact Address"
                      name="contactAddress"
                      control={control}
                      iconPosition="left"
                      placeholder="Enter contact address"
                      className="text-black"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <TextField
                      label="Company Phone Number"
                      name="companyPhoneNumber"
                      control={control}
                      iconPosition="left"
                      placeholder="Enter phone Number"
                      className="text-black"
                    />
                  </div>
                  <div>
                    <TextField
                      label="CAC Registration Number"
                      name="cacRegistrationNo"
                      control={control}
                      icon={<Mail size={18} />}
                      iconPosition="left"
                      placeholder="Enter CAC registration number"
                      className="text-black"
                    />
                  </div>
                  <div>
                    <DatePickerField
                      name="registrationDate"
                      label="Registration Date"
                      allowSameDay
                      control={control}
                      errors={errors}
                      dateFormat="do MMMM, yyyy"
                    />
                  </div>
                  <div>
                    <TextField
                      label="Source Of Capital"
                      name="sourceOfCapital"
                      control={control}
                      iconPosition="left"
                      placeholder="Enter source of capital"
                      className="text-black"
                    />
                  </div>
                  <div>
                    <TextField
                      label="Manager Name"
                      name="managerName"
                      control={control}
                      iconPosition="left"
                      placeholder="Enter manager name"
                      className="text-black"
                    />
                  </div>
                  <div>
                    <TextField
                      label="CEO Name"
                      name="ceoName"
                      control={control}
                      iconPosition="left"
                      placeholder="Enter CEO name"
                      className="text-black"
                    />
                  </div>
                  <div>
                    <TextField
                      label="Contact Person"
                      name="contactPerson"
                      control={control}
                      iconPosition="left"
                      placeholder="Enter contact person"
                      className="text-black"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Development Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-green-600">
                  <Building className="h-6 w-6 mr-2" />
                  Plot Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="">
                    <TextField
                      label="Plot Activity Details"
                      name="plotLocation"
                      control={control}
                      iconPosition="left"
                      placeholder="Describe the plot location"
                      className="text-black"
                    />
                  </div>
                  <div>
                    <SelectField
                      label="Land Acquisition Mode"
                      name="landAcquisitionMode"
                      options={LandAcquisitionMode}
                      control={control}
                    />
                  </div>
                  <div className="">
                    <TextField
                      label="Land Use Purpose"
                      name="landUsePurpose"
                      control={control}
                      iconPosition="left"
                      placeholder="Land Use Purpose"
                      className="text-black"
                    />
                  </div>
                  <div className="">
                    <TextField
                      label="Sheet Number"
                      name="sheetNo"
                      control={control}
                      iconPosition="left"
                      placeholder="Sheet number"
                      className="text-black"
                    />
                  </div>
                  <div className="">
                    <TextField
                      label="Area Office No"
                      name="areaOfficeNo"
                      control={control}
                      iconPosition="left"
                      placeholder="Area Office No"
                      className="text-black"
                    />
                  </div>
                  <div className="">
                    <TextField
                      label="Area Size"
                      name="areaSize"
                      control={control}
                      iconPosition="left"
                      placeholder="Area Size"
                      className="text-black"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Financial Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-blue-600">
                  <DollarSign className="h-6 w-6 mr-2" />
                  Financial Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <TextField
                      label="Proposed Development Cost"
                      name="proposedDevelopmentCost"
                      control={control}
                      iconPosition="left"
                      placeholder="Enter proposed Development Cost"
                      className="text-black"
                    />
                  </div>
                  <div>
                    <TextField
                      label="Development Financing Plan"
                      name="developmentFinancingPlan"
                      control={control}
                      iconPosition="left"
                      placeholder="Enter proposed Development Cost"
                      className="text-black"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* OTHERS */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-green-600">
                  <Building className="h-6 w-6 mr-2" />
                  Others
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="">
                    <TextField
                      label="Existing Land Location"
                      name="existingLandLocation"
                      control={control}
                      iconPosition="left"
                      placeholder="Existing Land Location"
                      className="text-black"
                    />
                  </div>
                  <div className="">
                    <TextField
                      label="Land Purpose"
                      name="landPurpose"
                      control={control}
                      iconPosition="left"
                      placeholder="Land Purpose"
                      className="text-black"
                    />
                  </div>
                  <div className="">
                    <TextField
                      label="Purpose Detail"
                      name="purposeDetail"
                      control={control}
                      iconPosition="left"
                      placeholder="Purpose Detail"
                      className="text-black"
                    />
                  </div>
                  <div>
                    <SelectField
                      label="Owns Customary Land"
                      name="ownsCustomaryLand"
                      options={IsPayedCustomary}
                      control={control}
                    />
                  </div>
                  <div>
                    <SelectField
                      label="Community Consent"
                      name="communityConsent"
                      options={IsPayedCustomary}
                      control={control}
                    />
                  </div>
                  <div>
                    <SelectField
                      label="Community Leader Title"
                      name="communityLeaderTitle"
                      options={TITLE}
                      control={control}
                    />
                  </div>
                  <div>
                    <TextField
                      label="Community LeaderName"
                      name="communityLeaderName"
                      control={control}
                      iconPosition="left"
                      placeholder="Enter first name"
                      className="text-black"
                    />
                  </div>
                  <div>
                    <DatePickerField
                      name="communityConsentDate"
                      label="Community ConsentDate"
                      allowSameDay
                      control={control}
                      errors={errors}
                      dateFormat="do MMMM, yyyy"
                    />
                  </div>
                  <div>
                    <SelectField
                      label="Signature Or Mark"
                      name="signatureOrMark"
                      options={IsPayedCustomary}
                      control={control}
                    />
                  </div>
                  <div>
                    <DatePickerField
                      name="declarationDate"
                      label="Declaration Date"
                      allowSameDay
                      control={control}
                      errors={errors}
                      dateFormat="do MMMM, yyyy"
                    />
                  </div>
                </div>
                {dataRes?.status === ApprovalStatus.approved && (
                  <div className="flex justify-center p-4 bg-green-50 border border-green-200 rounded-lg">
                    <Button
                      className="text-white bg-green-600 hover:bg-green-700"
                      onClick={() => handleDownloadCofO(dataRes?.id)}
                      label="Download Certificate of Occupancy (CofO)"
                      icon={<FileText size={18} />}
                    />
                  </div>
                )}
              </CardContent>
            </Card>

            <CustomaryFile control={control} />

            <ApplicationFee serviceType="LANDS_CUSTOMARY" />

            <ApplicationDeclaration control={control} />

            {/* Submit Section */}
            <div className="flex justify-end space-x-4 pt-6">
              <Button
                className="text-white bg-green-600 hover:bg-green-700"
                type="submit"
                label="Submit Application"
                // onClick={handleSubmit(processForm)}
                isLoading={isPending}
                disabled={isPending || !declarationReady}
              />
            </div>
          </div>
        </form>
      </main>
    </div>
  );
};

export default Customary;
