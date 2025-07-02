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
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Gender,
  IsPayedCustomary,
  LandAcquisitionMode,
  MaritalStatus,
  TITLE,
} from "@/lib/constants";
import { format } from "date-fns";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  CustomaryAllocationFormData,
  CustomaryAllocationFormSchema,
} from "@/validations/customary-application-schem";
import useMutateCustomary from "@/api/land/use-mutate-customary";
import { RequestMethod } from "@/types/enum";
import { toast } from "sonner";

const Customary = () => {
  const { control, handleSubmit, reset } = useForm<CustomaryAllocationFormData>(
    {
      resolver: zodResolver(CustomaryAllocationFormSchema),
    },
  );

  const { mutateAsync: mutateRegCustomary, isPending } = useMutateCustomary();

  const processForm = (data: any) => {
    console.log("Customary", data);
    const formattedData = {
      ...data,
      dateOfApplication: format(data.dateOfApplication, "yyyy-MM-dd"),
      dateOfBirth: format(data.dateOfBirth, "yyyy-MM-dd"),
      communityConsentDate: format(data.communityConsentDate, "yyyy-MM-dd"),
      declarationDate: format(data.declarationDate, "yyyy-MM-dd"),
      registrationDate: format(data.registrationDate, "yyyy-MM-dd"),
    };

    console.log({ formattedData });

    mutateRegCustomary(
      {
        requestMethod: RequestMethod.POST,
        formData: formattedData,
      },
      {
        onSuccess: (res) => {
          console.log({ res });
          toast.success("Customary", {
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
                      label="address"
                      name="address"
                      control={control}
                      iconPosition="left"
                      placeholder="Enter address"
                      className="text-black"
                    />
                  </div>
                  <div>
                    <TextField
                      label="Phone Number"
                      name="phone"
                      control={control}
                      //   icon={<Mail size={18} />}
                      iconPosition="left"
                      placeholder="Enter phone Number"
                      className="text-black"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                  {/* <div>
                    <TextField
                      label="Mobile"
                      name="mobile"
                      control={control}
                      iconPosition="left"
                      placeholder="Enter mobile number"
                      className="text-black"
                    />
                  </div> */}
                  {/* <div>
                    <TextField
                      label="Passport Number"
                      name="passportNo"
                      control={control}
                      iconPosition="left"
                      placeholder="Enter passport Number"
                      className="text-black"
                    />
                  </div> */}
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
                      label="Phone Number"
                      name="companyPhone"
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
                  {/* <div>
                    <TextField
                      label="Representative Name"
                      name="representativeName"
                      control={control}
                      iconPosition="left"
                      placeholder="Enter representative name"
                      className="text-black"
                    />
                  </div>
                  <div>
                    <TextField
                      label="Representative Email"
                      name="representativeEmail"
                      control={control}
                      iconPosition="left"
                      placeholder="Enter representative email"
                      className="text-black"
                    />
                  </div> */}
                  {/* <div>
                    <TextField
                      label="Representative Phone"
                      name="representativePhone"
                      control={control}
                      iconPosition="left"
                      placeholder="Enter representative phone"
                      className="text-black"
                    />
                  </div>
                  <div className="col-span-2">
                    <TextField
                      label="Representative Address"
                      name="representativeAddress"
                      control={control}
                      iconPosition="left"
                      placeholder="Enter representative address"
                      className="text-black"
                    />
                  </div> */}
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
                      label="Application Fee Amount"
                      name="applicationFeeAmount"
                      control={control}
                      iconPosition="left"
                      placeholder="Enter Application Fee Amount"
                      className="text-black"
                    />
                  </div>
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
                      placeholder="Describe Development Financing Plan"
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
                  <div className="">
                    <TextField
                      label="Proposed Building Type"
                      name="proposedBuildingType"
                      control={control}
                      iconPosition="left"
                      placeholder="Proposed Building Type"
                      className="text-black"
                    />
                  </div>
                  <div className="">
                    <TextField
                      label="Plot Size"
                      name="plotSize"
                      control={control}
                      iconPosition="left"
                      placeholder="Plot Size"
                      className="text-black"
                    />
                  </div>
                  <div className="">
                    <TextField
                      label="Plot Size Other"
                      name="plotSizeOther"
                      control={control}
                      iconPosition="left"
                      placeholder="Plot Size Other"
                      className="text-black"
                    />
                  </div>
                  <div>
                    <SelectField
                      label="Payment Made"
                      name="isPayed"
                      options={IsPayedCustomary}
                      control={control}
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
                      // icon={<Mail size={18} />}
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
                      label="declaration Date"
                      allowSameDay
                      control={control}
                      dateFormat="do MMMM, yyyy"
                    />
                  </div>
                  <div className="mt-1">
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
                  <div className="mt-1">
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
                  </div>
                  <div>
                    <Label htmlFor="communityConsentLetter">
                      Community Consent Letter
                    </Label>
                    <Controller
                      name="communityConsentLetter"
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
                    <Label htmlFor="developmentSketch">
                      Development Sketch
                    </Label>
                    <Controller
                      name="developmentSketch"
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
                    <Label htmlFor="affidavit">Affidavit</Label>
                    <Controller
                      name="affidavit"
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

export default Customary;
