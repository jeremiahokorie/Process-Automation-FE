import { ArrowLeft, Factory, Info, Trash2, User } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ApplyPermitSchema,
  WastePermitInputs,
} from "@/validations/apply-permit-schema";
import TextField from "@/components/ui/forms/floating-input";
import { DatePickerField } from "@/components/ui/forms";
import { Button } from "@/components/ui/button";
import FloatingSelectField from "@/components/ui/forms/floating-select-field";
import { permitType, WasteSource } from "@/lib/constants";
import { format } from "date-fns";
import useMutateApplyPermit from "@/api/basepa/use-mutate-permit";
import { RequestMethod } from "@/types/enum";
import { toast } from "sonner";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import EventFileUpload from "@/components/upload/batch-file-upload";
import PaymentRedirect from "@/components/ui/alert-dialog/payment-redirect";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const initialState = {
  result: {},
  preview: "",
  hasFile: false,
  error: [],
};

const ApplyPermit = () => {
  const navigate = useNavigate();
  const { control, handleSubmit, watch, setValue, reset } =
    useForm<WastePermitInputs>({
      resolver: zodResolver(ApplyPermitSchema),
    });

  const [file, setFile] = useState<any>(initialState);
  // const [successData, setSuccessData] = useState<any>({});
  const [success, setSuccess] = useState(false);
  const resetFile = () => setFile(initialState);

  const hasAudit = watch("hasEnvironmentalAudit");
  const { mutateAsync: mutateApplyPermit, isPending } = useMutateApplyPermit();

  const processForm = (values: WastePermitInputs) => {
    const requestPayload = {
      ...values,
      wasteQuantity: Number(values?.wasteQuantity),
      applicationDate: format(values.applicationDate, "yyyy-MM-dd"),
    };
    console.log({ requestPayload });

    mutateApplyPermit(
      {
        requestMethod: RequestMethod.POST,
        requestPayload,
      },
      {
        onSuccess: (res) => {
          console.log({ res });
          toast.success("Permit Application", {
            description: res?.data?.message,
          });
          reset();
          setSuccess(true);
          // setSuccessData(res?.data?.data);
          // const width = 600;
          // const height = 700;
          // const left = window.screen.width / 2 - width / 2;
          // const top = window.screen.height / 2 - height / 2;

          // window.open(
          //   res?.data?.data?.authorizationUrl,
          //   "PaymentWindow",
          //   `width=${width},height=${height},top=${top},left=${left},resizable=yes,scrollbars=yes`,
          // );
          // navigate("/BASEPA");
        },
        onError: (err: any) => {
          console.log({ err });

          const { message } = err.response.data;
          toast.error("Error", { description: message });
        },
      },
    );
  };

  // const handlePrint = () => {
  //   // Define popup window size and position
  //   const width = 800;
  //   const height = 900;
  //   const left = window.screen.width / 2 - width / 2;
  //   const top = window.screen.height / 2 - height / 2;

  //   const isMobile =
  //     /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) ||
  //     window.innerWidth < 768;

  //   if (isMobile) {
  //     // Open in a new tab on mobile
  //     window.open(successData?.authorizationUrl, "_blank");
  //   } else {
  //     // Open a popup window on desktop
  //     window.open(
  //       successData?.authorizationUrl,
  //       "PrintWaybillWindow",
  //       `width=${width},height=${height},top=${top},left=${left},resizable=yes,scrollbars=yes`,
  //     );
  //   }
  // };

  return (
    <div>
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="rounded-lg overflow-hidden">
            <div className="mb-6">
              <Link
                to="/BASEPA"
                className="flex items-center text-blue-600 hover:text-blue-800 mb-4"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Link>
              <h1 className="text-3xl font-bold text-gray-900">
                Waste Management Permit Application
              </h1>
              <p className="text-gray-600">
                Complete all fields to submit your application
              </p>
            </div>

            {/* Form Content */}
            <form onSubmit={handleSubmit(processForm)} className="space-y-6">
              <div className="space-y-8">
                {/* Applicant Information Section */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center text-green-600">
                      <User className="h-5 w-5 text-green-600 mr-2" />
                      Applicant Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <TextField
                          label="Applicant Name"
                          name="applicantName"
                          control={control}
                          iconPosition="left"
                          placeholder="Enter your applicant name"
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
                      <div>
                        <TextField
                          label="Phone Number"
                          name="phone"
                          control={control}
                          iconPosition="left"
                          placeholder="Enter phone number"
                          className="text-black"
                        />
                      </div>
                      <div>
                        <TextField
                          label="Email Address"
                          name="email"
                          control={control}
                          iconPosition="left"
                          placeholder="Enter email address"
                          className="text-black"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <TextField
                          label="Address"
                          name="address"
                          control={control}
                          iconPosition="left"
                          placeholder="Enter address"
                          className="text-black"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Waste Information Section */}

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center text-blue-600">
                      <Trash2 className="h-6 w-6 mr-2" />
                      Waste Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="">
                        <FloatingSelectField
                          defaultValue=""
                          label="Permit Type"
                          // disabled
                          control={control}
                          options={permitType}
                          name="permitType"
                          className="py-6"
                        />
                      </div>
                      <div>
                        <TextField
                          label="Waste Description"
                          name="wasteDescription"
                          control={control}
                          iconPosition="left"
                          placeholder="Enter Waste Description"
                          className="text-black"
                        />
                      </div>
                      <div className="">
                        <FloatingSelectField
                          defaultValue=""
                          label="Waste Source"
                          // disabled
                          control={control}
                          options={WasteSource}
                          name="wasteSource"
                          className="py-6"
                        />
                      </div>
                      <div>
                        <TextField
                          label="Waste Quantity (tons)"
                          name="wasteQuantity"
                          type="number"
                          control={control}
                          iconPosition="left"
                          placeholder="Enter Waste Quantity (tons)"
                          className="text-black"
                        />
                      </div>
                      <div>
                        <TextField
                          label="Disposal Frequency"
                          name="disposalFrequency"
                          control={control}
                          iconPosition="left"
                          placeholder="e.g., Daily, Weekly, Monthly"
                          className="text-black"
                        />
                      </div>
                      <div>
                        <TextField
                          label="Disposal Method"
                          name="disposalMethod"
                          control={control}
                          iconPosition="left"
                          placeholder="Enter disposal method"
                          className="text-black"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <TextField
                          label="Disposal Location"
                          name="disposalLocation"
                          control={control}
                          iconPosition="left"
                          placeholder="Enter disposal location"
                          className="text-black"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Facility Information Section */}

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center text-green-600">
                      <Factory className="h-6 w-6 mr-2" />
                      Facility Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <TextField
                          label="Facility Name"
                          name="facilityName"
                          control={control}
                          iconPosition="left"
                          placeholder="Enter facility Name"
                          className="text-black"
                        />
                      </div>
                      <div>
                        <TextField
                          label="Facility Address"
                          name="facilityAddress"
                          control={control}
                          iconPosition="left"
                          placeholder="Enter facility address"
                          className="text-black"
                        />
                      </div>
                      <div>
                        <TextField
                          label="Industry Type"
                          name="industryType"
                          control={control}
                          iconPosition="left"
                          placeholder="Enter industry Type"
                          className="text-black"
                        />
                      </div>
                      <div>
                        <TextField
                          label="Operational License Number"
                          name="operationalLicenseNumber"
                          control={control}
                          iconPosition="left"
                          placeholder="Enter operational License Number"
                          className="text-black"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Additional Information Section */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center text-green-600">
                      <Info className="h-6 w-6 mr-2" />
                      Additional Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Has Environmental Audit
                        </label>
                        <div className="flex items-center mt-2 space-x-4">
                          <label className="flex items-center">
                            <input
                              type="radio"
                              name="hasAudit"
                              checked={hasAudit === true}
                              onChange={() =>
                                setValue("hasEnvironmentalAudit", true)
                              }
                              className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                            />
                            <span className="ml-2 text-sm text-gray-700">
                              Yes
                            </span>
                          </label>
                          <label className="flex items-center">
                            <input
                              type="radio"
                              name="hasAudit"
                              checked={hasAudit === false}
                              onChange={() =>
                                setValue("hasEnvironmentalAudit", false)
                              }
                              className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                            />
                            <span className="ml-2 text-sm text-gray-700">
                              No
                            </span>
                          </label>
                        </div>
                      </div>
                      <div>
                        <DatePickerField
                          name="applicationDate"
                          label="Application Date"
                          allowSameDay
                          control={control}
                          dateFormat="do MMMM, yyyy"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <div className="mb-8">
                  <p className="mt-4 font-bold">Additional Files</p>
                  <div className="col-span-2">
                    <EventFileUpload
                      resetFile={resetFile}
                      file={file}
                      setFile={setFile}
                    />
                  </div>
                </div>

                {/* Submit Button */}
                <div className="flex justify-end">
                  <Button
                    className="w-full text-white bg-green-600 hover:bg-green-700"
                    type="submit"
                    label="Submit Application"
                    onClick={handleSubmit(processForm)}
                    isLoading={isPending}
                  />
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>

      <PaymentRedirect
        title="Apply New Permit"
        open={success}
        // handlePrint={handlePrint}
        handleClose={() => navigate("/BASEPA")}
        reload={() => window.location.reload()}
      />
    </div>
  );
};

export default ApplyPermit;
