import {
  ArrowLeft,
  FileText,
  User,
  MapPin,
  Building,
  DollarSign,
  Calendar,
  Mail,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Link } from "react-router-dom";
import { DatePickerField, SelectField, TextField } from "@/components/ui/forms";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ApplicationFeeCategory,
  AssignedStatus,
  CompensationStatus,
  Countries,
  FeeType,
  Gender,
  IsLandDeveloped,
  MaritalStatus,
  Occupations,
  ResidentialType,
  TITLE,
  TypesOfPlots,
} from "@/lib/constants";
import RadioField from "@/components/ui/forms/radio-field";
import {
  LandApplicationFormData,
  LandApplicationFormSchema,
} from "@/validations/statutory-application-schema";
import {
  StatutoryFileInputs,
  StatutoryFileSchema,
} from "@/validations/statutory-file-schema";
import useMutateStatutory from "@/api/land/use-mutate-statutory";
import { format } from "date-fns";
import StatutoryFile from "./statutory-file";
import { useState } from "react";
import { RequestMethod } from "@/types/enum";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

const LandStatutory = () => {
  const navigate = useNavigate();
  const { control, handleSubmit, reset, formState: { errors } } = useForm<LandApplicationFormData & StatutoryFileInputs>({
    resolver: zodResolver(
      z.object({
        ...LandApplicationFormSchema.shape,
        ...StatutoryFileSchema.shape,
      })
    ),
  });

  const { mutateAsync: mutateRegStatutory, isPending } = useMutateStatutory();
  const [dataRes, setDataRes] = useState({});

  const processForm = (data: any) => {
    const formattedData = {
      ...data,
      applicationDate: format(data.applicationDate, "yyyy-MM-dd"),
      assignedDate: data.assignedDate ? format(data.assignedDate, "yyyy-MM-dd") : undefined,
      dateOfBirth: format(data.dateOfBirth, "yyyy-MM-dd"),
      dateOfAcquisition: format(data.dateOfAcquisition, "yyyy-MM-dd"),
      declarationDate: format(data.declarationDate, "yyyy-MM-dd"),
      isPayed: data.isPayed === "Yes" ? true : false,
      isLandDeveloped: data.isLandDeveloped === "Yes" ? true : false,
      assignedLandDeveloped:
        data.assignedLandDeveloped === "Yes" ? true : false,
      isAssignorOrAssignee: data.isAssignorOrAssignee === "Yes" ? true : false,
      ownsStateLand: data.ownsStateLand === "Yes" ? true : false,
      propertyPreviouslyAcquiredByGovernment:
        data.propertyPreviouslyAcquiredByGovernment === "Yes" ? true : false,
    };

    // Remove files from the data object to avoid sending them as JSON
    const {
      passportPhoto,
      taxClearance,
      feeReceipt,
      ageDeclaration,
      naturalizationDoc,
      oathDeclaration,
      ...jsonPayload
    } = formattedData;

    const unifiedFormData = new FormData();
    const jsonBlob = new Blob([JSON.stringify(jsonPayload)], {
      type: 'application/json'
    });
    unifiedFormData.append('data', jsonBlob);

    // Append files
    const filesMap = {
      passportPhoto,
      taxClearance,
      feeReceipt,
      ageDeclaration,
      naturalizationDoc,
      oathDeclaration,
    };

    Object.entries(filesMap).forEach(([key, file]) => {
      if (file instanceof File) {
        unifiedFormData.append(key, file);
      }
    });

    mutateRegStatutory(
      {
        requestMethod: RequestMethod.POST,
        formData: unifiedFormData,
      },
      {
        onSuccess: (res) => {
          setDataRes(res.data);
          toast.success("Statutory", {
            description: res?.data?.message,
          });
          reset();
          navigate("/apply-land");
        },
        onError: (err: any) => {
          const { message } = err.response?.data || { message: "An error occurred" };
          toast.error(message);
        },
      },
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <div className="mb-6">
          <Link
            to="/apply-land"
            className="flex items-center text-blue-600 hover:text-blue-800 mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">
            Land Statutory Application
          </h1>
          <p className="text-gray-600">
            Complete your land statutory application form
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
                  <div>
                    <TextField
                      label="Application Number"
                      name="applicationNo"
                      control={control}
                      asterik
                      // icon={<Mail size={18} />}
                      iconPosition="left"
                      placeholder="Enter your Application number"
                      className="text-black"
                    />
                  </div>
                  <div>
                    <TextField
                      label="LUAC Number"
                      name="luacNo"
                      control={control}
                      asterik
                      // icon={<Mail size={18} />}
                      iconPosition="left"
                      placeholder="Enter LUAC number"
                      className="text-black"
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
                      name="title"
                      options={TITLE}
                      control={control}
                      asterik
                    />
                  </div>
                  <div>
                    <TextField
                      label="Title(others) - optional"
                      name="titleOther"
                      control={control}
                      // icon={<Mail size={18} />}
                      iconPosition="left"
                      placeholder="Enter title"
                      className="text-black"
                    />
                  </div>
                  <div>
                    <TextField
                      label="First Name"
                      name="firstName"
                      control={control}
                      asterik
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
                      asterik
                      iconPosition="left"
                      placeholder="Enter Last name"
                      className="text-black"
                    />
                  </div>
                  <div>
                    <SelectField
                      label="Nationality"
                      name="nationality"
                      options={Countries}
                      control={control}
                      asterik
                      placeholder="Enter Nationality"
                    />
                  </div>
                  <div>
                    <TextField
                      label="Nationality Other"
                      name="nationalityOther"
                      control={control}
                      // icon={<Mail size={18} />}
                      iconPosition="left"
                      placeholder="Enter Nationality Other"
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
                      asterik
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
                      asterik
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
                      label="Gender"
                      name="gender"
                      options={Gender}
                      control={control}
                      asterik
                    />
                  </div>
                  <div>
                    <SelectField
                      label="Marital Status"
                      name="maritalStatus"
                      options={MaritalStatus}
                      control={control}
                      asterik
                    />
                  </div>
                  <div>
                    <SelectField
                      label="Occupation"
                      name="occupation"
                      options={Occupations}
                      control={control}
                      asterik
                      placeholder="Enter occupation"
                    />
                  </div>
                  <div>
                    <TextField
                      label="Other occupation"
                      name="occupationOther"
                      control={control}
                      iconPosition="left"
                      placeholder="Enter occupation"
                      className="text-black"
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
                      asterik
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
                      asterik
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
                      asterik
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

            {/* Land Ownership Details */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-blue-600">
                  <Building className="h-6 w-6 mr-2" />
                  Land Ownership Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>Do you own state land?</Label>
                      <RadioField
                        className="mt-2"
                        name="ownsStateLand"
                        control={control}
                        data={AssignedStatus}
                      />
                    </div>
                    <div>
                      <div>
                        <Label>Is the land developed?</Label>
                        <RadioField
                          className="mt-2"
                          name="isLandDeveloped"
                          control={control}
                          data={IsLandDeveloped}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="w-full">
                      <TextField
                        label="Existing Title No"
                        name="existingTitleNo"
                        control={control}
                        icon={<Mail size={18} />}
                        iconPosition="left"
                        placeholder="Enter existing title No"
                        className="text-black w-full"
                      />
                    </div>
                    <div className="w-full">
                      <TextField
                        label="Existing Land Location"
                        name="existingLandLocation"
                        control={control}
                        icon={<Mail size={18} />}
                        iconPosition="left"
                        placeholder="Enter Existing Land Location"
                        className="text-black w-full"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label>Are you an Assignor or Assignee?</Label>
                      <RadioField
                        className="mt-2"
                        name="isAssignorOrAssignee"
                        control={control}
                        data={IsLandDeveloped}
                      />
                    </div>
                    <div className="w-full">
                      <TextField
                        label="Assigned Title No"
                        name="assignedTitleNo"
                        control={control}
                        icon={<Mail size={18} />}
                        iconPosition="left"
                        placeholder="Enter Assigned Title No"
                        className="text-black w-full"
                      />
                    </div>
                    <div className="w-full">
                      <TextField
                        label="Assigned Land Location"
                        name="assignedLandLocation"
                        control={control}
                        icon={<Mail size={18} />}
                        iconPosition="left"
                        placeholder="Enter Assigned Land Location"
                        className="text-black w-full"
                      />
                    </div>
                  </div>
                  <div className="">
                    <TextField
                      label="Name and Last Known address of assignee or Assignor"
                      name="assigneeOrAssignorNameAndAddress"
                      control={control}
                      iconPosition="left"
                      placeholder="Enter name and address"
                      className="text-black"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <DatePickerField
                        name="assignedDate"
                        label="Date Assigned"
                        allowSameDay
                        control={control}
                        dateFormat="do MMMM, yyyy"
                      />
                    </div>
                    <div className="">
                      <TextField
                        label="Assignee Name And Address"
                        name="assigneeNameAndAddress"
                        control={control}
                        iconPosition="left"
                        placeholder="Enter name and address"
                        className="text-black"
                      />
                    </div>
                    <div>
                      <Label>Assignee land developed?</Label>
                      <RadioField
                        className="mt-2"
                        name="assignedLandDeveloped"
                        control={control}
                        data={IsLandDeveloped}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Development Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-green-600">
                  <Building className="h-6 w-6 mr-2" />
                  Development Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <SelectField
                      label="Plot Type"
                      name="plotType"
                      options={TypesOfPlots}
                      control={control}
                    />
                  </div>
                  <div>
                    <SelectField
                      label="Residential Building Type"
                      name="residentialBuildingType"
                      options={ResidentialType}
                      control={control}
                    />
                  </div>
                </div>
                <div className="">
                  <TextField
                    label="Plot Activity Details"
                    name="plotActivityDetail"
                    control={control}
                    iconPosition="left"
                    placeholder="Describe the intended use of the plot"
                    className="text-black"
                  />
                </div>
                <div className="">
                  <TextField
                    label="Plot Type Details"
                    name="plotTypeDetail"
                    control={control}
                    iconPosition="left"
                    placeholder="Describe the plot type details"
                    className="text-black"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="">
                    <TextField
                      label="Plot Size"
                      name="plotSize"
                      control={control}
                      iconPosition="left"
                      placeholder="Describe the plot size"
                      className="text-black"
                    />
                  </div>
                  <div className="">
                    <TextField
                      label="Plot Size (other)"
                      name="plotSizeOther"
                      control={control}
                      iconPosition="left"
                      placeholder="Describe the plot size details"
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
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <SelectField
                      label="Application Fee Category"
                      name="applicationFeeCategory"
                      options={ApplicationFeeCategory}
                      control={control}
                    />
                  </div>
                  <div>
                    <SelectField
                      label="Application Fee Type"
                      name="applicationFeeType"
                      options={FeeType}
                      control={control}
                    />
                  </div>
                  <div>
                    <TextField
                      type="number"
                      label="Application Fee Amount"
                      name="applicationFeeAmount"
                      control={control}
                      iconPosition="left"
                      placeholder="Enter application Fee Amount"
                      className="text-black"
                    />
                  </div>
                  <div>
                    <TextField
                      label="OtherFees Breakdown"
                      name="otherFeesBreakdown"
                      control={control}
                      iconPosition="left"
                      placeholder="Enter other Fees Breakdown"
                      className="text-black"
                    />
                  </div>
                  <div>
                    <TextField
                      type="number"
                      label="Proposed Investment Amount"
                      name="proposedInvestment"
                      control={control}
                      iconPosition="left"
                      placeholder="Enter amount"
                      className="text-black"
                    />
                  </div>
                  <div>
                    <TextField
                      label="Investment Financing"
                      name="investmentFinancing"
                      control={control}
                      iconPosition="left"
                      placeholder="Describe investment Financing"
                      className="text-black"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <TextField
                      label="Development Finance Source"
                      name="developmentFinanceSource"
                      control={control}
                      iconPosition="left"
                      placeholder="Describe the source of development financing"
                      className="text-black"
                    />
                  </div>
                  <div>
                    <Label>Is Payed?</Label>
                    <RadioField
                      className="mt-2"
                      name="isPayed"
                      control={control}
                      data={AssignedStatus}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Previous Acquisition Details */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-green-600">
                  <Calendar className="h-6 w-6 mr-2" />
                  Previous Acquisition Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <div>
                    <Label>
                      Was this property previously acquired by government?
                    </Label>
                    <RadioField
                      className="mt-2"
                      name="propertyPreviouslyAcquiredByGovernment"
                      control={control}
                      data={IsLandDeveloped}
                    />
                  </div>
                </div>
                <div>
                  <TextField
                    label="Acquisition Details"
                    name="acquisitionDetails"
                    control={control}
                    iconPosition="left"
                    placeholder="Provide details of previous acquisition"
                    className="text-black"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <TextField
                      label="location"
                      name="location"
                      control={control}
                      iconPosition="left"
                      placeholder="Enter location"
                      className="text-black"
                    />
                  </div>
                  <div>
                    <DatePickerField
                      name="dateOfAcquisition"
                      label="Date of Acquisition"
                      allowSameDay
                      control={control}
                      errors={errors}
                      dateFormat="do MMMM, yyyy"
                    />
                  </div>
                  <div>
                    <TextField
                      label="Acquiring Authority"
                      name="acquiringAuthority"
                      control={control}
                      iconPosition="left"
                      placeholder="Enter acquiring authority"
                      className="text-black"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <SelectField
                      label="Compensation Status"
                      name="compensationStatus"
                      options={CompensationStatus}
                      control={control}
                    />
                  </div>
                  <div>
                    <TextField
                      label="Compensation Part Payment"
                      name="compensationPartPayment"
                      control={control}
                      iconPosition="left"
                      placeholder="Enter compensation Part Payment"
                      className="text-black"
                    />
                  </div>
                </div>
                <p>
                  SWORN DECLARATION BY APPLICANT: do here by solemnly sincerely
                  declare and say that the information given on this application
                  is correct to the best of my knowledge, information and belief
                  and I hereby solemnly undertake to surrender to the Abia State
                  Government any plot of Land that may be allocated to me in
                  response to this application if is discovered that the
                  information given is not correct of if fall or neglect to
                  develop the said and within the time prescribe by the
                  Government. I
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <p>
                      I{" "}
                      <span className="text-xs text-gray-400">
                        indicate your name below
                      </span>
                    </p>
                    <div>
                      <TextField
                        // label="Compensation Part Payment"
                        name="swornDeclaration"
                        control={control}
                        iconPosition="left"
                        placeholder="Enter your name here"
                        className="text-black"
                      />
                    </div>
                  </div>
                  <div className="-mt-1">
                    <DatePickerField
                      name="declarationDate"
                      label="Date"
                      allowSameDay
                      control={control}
                      errors={errors}
                      dateFormat="do MMMM, yyyy"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-green-600">
                  <MapPin className="h-6 w-6 mr-2" />
                  GPS
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <TextField
                      label="Latitude"
                      name="latitude"
                      control={control}
                      // icon={<Mail size={18} />}
                      iconPosition="left"
                      placeholder="Enter latitude"
                      className="text-black"
                    />
                  </div>
                  <div>
                    <TextField
                      label="Longitude"
                      name="longitude"
                      control={control}
                      // icon={<Mail size={18} />}
                      iconPosition="left"
                      placeholder="Enter longitude"
                      className="text-black"
                    />
                  </div>
                  <div>
                    <TextField
                      label="Altitude"
                      name="altitude"
                      control={control}
                      // icon={<Mail size={18} />}
                      iconPosition="left"
                      placeholder="Enter altitude"
                      className="text-black"
                    />
                  </div>
                  <div>
                    <TextField
                      label="GPS Accuracy"
                      name="gpsAccuracy"
                      control={control}
                      // icon={<Mail size={18} />}
                      iconPosition="left"
                      placeholder="Enter gpsAccuracy"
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

            {/* Submit Section */}
            <div className="flex justify-end space-x-4">
              <Button
                className=" text-white bg-green-600 hover:bg-green-700"
                type="submit"
                label="Submit Application"
                // onClick={handleSubmit(processForm)}
                isLoading={isPending}
              />
            </div>
            <StatutoryFile control={control} />
          </div>
        </form>
      </main>
    </div>
  );
};

export default LandStatutory;
