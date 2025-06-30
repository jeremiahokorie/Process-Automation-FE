import {
  ArrowLeft,
  FileText,
  User,
  MapPin,
  Building,
  DollarSign,
  Upload,
  Calendar,
  Mail,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link } from "react-router-dom";
import { DatePickerField, SelectField, TextField } from "@/components/ui/forms";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AssignedStatus,
  CompensationStatus,
  Gender,
  IsLandDeveloped,
  MaritalStatus,
  ResidentialType,
  TITLE,
  TypesOfPlots,
} from "@/lib/constants";
import RadioField from "@/components/ui/forms/radio-field";
import {
  LandApplicationFormData,
  LandApplicationFormSchema,
} from "@/validations/statutory-application-schema";
import useMutateStatutory from "@/api/land/use-mutate-statutory";
import { format } from "date-fns";
import { toast } from "sonner";
import { RequestMethod } from "@/types/enum";

const LandStatutory = () => {
  const { control, handleSubmit, reset } = useForm<LandApplicationFormData>({
    resolver: zodResolver(LandApplicationFormSchema),
  });

  const { mutateAsync: mutateRegStatutory, isPending } = useMutateStatutory();

  const processForm = (data: any) => {
    console.log("Stattory", data);

    const formattedData = {
      ...data,
      dateOfAcquisition: format(data.dateOfAcquisition, "yyyy-MM-dd"),
      dateOfApplication: format(data.dateOfApplication, "yyyy-MM-dd"),
      dateOfBirth: format(data.dateOfBirth, "yyyy-MM-dd"),
    };

    mutateRegStatutory(
      {
        requestMethod: RequestMethod.POST,
        formData: formattedData,
      },
      {
        onSuccess: (res) => {
          console.log({ res });
          toast.success("Business Registration", {
            description: res?.data?.message,
          });
          reset();
        },
        onError: (err: any) => {
          console.log({ err });

          const { message } = err.response.data;
          toast.error(message);
        },
      },
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* <DashboardHeader /> */}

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
        <form onSubmit={handleSubmit(processForm)} className="space-y-6">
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
                      name="dateOfApplication"
                      label="Date of Application"
                      allowSameDay
                      control={control}
                      dateFormat="do MMMM, yyyy"
                    />
                  </div>
                  <div>
                    <TextField
                      label="Application Number"
                      name="applicationNo"
                      control={control}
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
                      name="applicantTitle"
                      options={TITLE}
                      control={control}
                    />
                  </div>
                  <div>
                    <TextField
                      label="Name of Applicant"
                      name="nameOfApplicant"
                      control={control}
                      // icon={<Mail size={18} />}
                      iconPosition="left"
                      placeholder="Enter applicant name"
                      className="text-black"
                    />
                  </div>
                  <div>
                    <TextField
                      label="Nationality"
                      name="nationality"
                      control={control}
                      // icon={<Mail size={18} />}
                      iconPosition="left"
                      placeholder="Enter Nationality"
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
                    <TextField
                      label="Occupation"
                      name="occupation"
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
                      //   icon={<Mail size={18} />}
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
                      //   icon={<Mail size={18} />}
                      iconPosition="left"
                      placeholder="Enter LGA"
                      className="text-black"
                    />
                  </div>
                  <div>
                    <TextField
                      label="Phone Number"
                      name="telephoneNumber"
                      control={control}
                      //   icon={<Mail size={18} />}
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
                  <div>
                    <div>
                      <Label>Do you own state land?</Label>
                      <RadioField
                        className="mt-2"
                        name="ownsStateLand"
                        control={control}
                        data={AssignedStatus}
                      />
                    </div>
                  </div>
                  <div>
                    <div>
                      <Label>Are you an Assignor or Assignee?</Label>
                      <RadioField
                        className="mt-2"
                        name="isAssignorOrAssignee"
                        control={control}
                        data={IsLandDeveloped}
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
                      label="Application Fee Category"
                      name="applicationFeeCategory"
                      control={control}
                      iconPosition="left"
                      placeholder="Enter application fee category"
                      className="text-black"
                    />
                  </div>
                  <div>
                    <TextField
                      label="Proposed Investment Amount"
                      name="proposedInvestment"
                      control={control}
                      iconPosition="left"
                      placeholder="Enter amount"
                      className="text-black"
                    />
                  </div>
                </div>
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
                <div>
                  <SelectField
                    label="Compensation Status"
                    name="compensationStatus"
                    options={CompensationStatus}
                    control={control}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Document Upload */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-blue-600">
                  <Upload className="h-6 w-6 mr-2" />
                  Required Documents
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="passportPhoto">Passport Photograph</Label>
                      <Controller
                        name="passportPhoto"
                        control={control}
                        render={({ field: { onChange, name } }) => (
                          <Input
                            id={name}
                            type="file"
                            accept=".pdf,.jpg,.png,.jpeg"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              onChange(file || undefined);
                            }}
                          />
                        )}
                      />
                    </div>
                    <div>
                      <Label htmlFor="passportOfOwner">Passport of Owner</Label>
                      <Controller
                        name="passportOfOwner"
                        control={control}
                        render={({ field: { onChange, name } }) => (
                          <Input
                            id={name}
                            type="file"
                            accept=".pdf,.jpg,.png,.jpeg"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              onChange(file || undefined);
                            }}
                          />
                        )}
                      />
                      {/* <Input
                        {...register("passportOfOwner", {
                          setValueAs: (value: FileList) =>
                            value?.[0] || undefined,
                        })}
                        {...register("passportOfOwner")}
                        id="passportOfOwner"
                        type="file"
                        accept=".pdf,.jpg,.png"
                      /> */}
                    </div>
                    <div>
                      <Label htmlFor="taxClearance">
                        Tax Clearance Certificate
                      </Label>
                      <Controller
                        name="taxClearance"
                        control={control}
                        render={({ field: { onChange, name } }) => (
                          <Input
                            id={name}
                            type="file"
                            accept=".pdf,.jpg,.png,.jpeg"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              onChange(file || undefined);
                            }}
                          />
                        )}
                      />
                      {/* <Input
                        {...register("taxClearance")}
                        id="taxClearance"
                        type="file"
                        accept=".pdf,.jpg,.png" */}
                      {/* /> */}
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="feeReceipt">Fee Receipt</Label>
                      <Controller
                        name="feeReceipt"
                        control={control}
                        render={({ field: { onChange, name } }) => (
                          <Input
                            id={name}
                            type="file"
                            accept=".pdf,.jpg,.png,.jpeg"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              onChange(file || undefined);
                            }}
                          />
                        )}
                      />
                      {/* <Input
                        {...register("feeReceipt")}
                        id="feeReceipt"
                        type="file"
                        accept=".pdf,.jpg,.png"
                      /> */}
                    </div>
                    <div>
                      <Label htmlFor="ageDeclaration">Age Declaration</Label>
                      <Controller
                        name="ageDeclaration"
                        control={control}
                        render={({ field: { onChange, name } }) => (
                          <Input
                            id={name}
                            type="file"
                            accept=".pdf,.jpg,.png,.jpeg"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              onChange(file || undefined);
                            }}
                          />
                        )}
                      />
                      {/* <Input
                        {...register("ageDeclaration")}
                        id="ageDeclaration"
                        type="file"
                        accept=".pdf,.jpg,.png"
                      /> */}
                    </div>
                    <div>
                      <Label htmlFor="naturalizationDoc">
                        Naturalization Document
                      </Label>
                      <Controller
                        name="naturalizationDoc"
                        control={control}
                        render={({ field: { onChange, name } }) => (
                          <Input
                            id={name}
                            type="file"
                            accept=".pdf,.jpg,.png,.jpeg"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              onChange(file || undefined);
                            }}
                          />
                        )}
                      />
                      {/* <Input
                        {...register("naturalizationDoc")}
                        id="naturalizationDoc"
                        type="file"
                        accept=".pdf,.jpg,.png"
                      /> */}
                    </div>
                  </div>
                </div>
                <div>
                  <Label htmlFor="oathDeclaration">Oath of Declaration</Label>
                  <Controller
                    name="oathDeclaration"
                    control={control}
                    render={({ field: { onChange, name } }) => (
                      <Input
                        id={name}
                        type="file"
                        accept=".pdf,.jpg,.png,.jpeg"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          onChange(file || undefined);
                        }}
                      />
                    )}
                  />
                  {/* <Input
                    {...register("oathDeclaration")}
                    id="oathDeclaration"
                    type="file"
                    accept=".pdf,.jpg,.png"
                  /> */}
                </div>
              </CardContent>
            </Card>

            {/* Submit Section */}
            <div className="flex justify-end space-x-4 pt-6">
              <Link to="/">
                <Button variant="outline" size="lg">
                  Cancel
                </Button>
              </Link>
              <Button
                className="w-full text-white bg-green-600 hover:bg-green-700"
                type="submit"
                label="Submit Application"
                // onClick={handleSubmit(processForm)}
                isLoading={isPending}
              />
            </div>
          </div>
        </form>
      </main>
    </div>
  );
};

export default LandStatutory;
