import { FileText, Filter } from "lucide-react";
import FloatingSelectField from "@/components/ui/forms/floating-select-field";
import { applicationTypes, reportTypes } from "@/lib/constants";
import { SubmitHandler, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
// import TextField from "@/components/ui/forms/floating-input";
import { DatePickerField } from "@/components/ui/forms";
import { Button } from "@/components/ui/button";
import { ReportSchema, ReportSchemaInputs } from "@/validations/report-schema";
import useMutateReporting from "@/api/reporting/use-mutate-reporting";
import { RequestMethod } from "@/types/enum";
import { toast } from "sonner";
import { format } from "date-fns";
// import { getMimeType } from "@/lib/helpers";

export default function ReportGeneratorPage(): JSX.Element {
  const { control, handleSubmit, reset } = useForm<ReportSchemaInputs>({
    resolver: zodResolver(ReportSchema),
    defaultValues: {
      applicationType: "",
      // fileType: "",
      // applicantName: "",
      reportType: "",
      startDate: "" as any,
      endDate: "" as any,
    },
  });

  const { mutateAsync: mutateReporting, isPending } = useMutateReporting();

  // const processForm: SubmitHandler<ReportSchemaInputs> = async (data) => {
  //   console.log({ data });
  //   const requestPayload = {
  //     ...data,
  //     applicationType: Number(data?.applicationType),
  //     startDate: format(data?.startDate, "yyyy-MM-dd"),
  //     endDate: format(data?.endDate, "yyyy-MM-dd"),
  //   };

  //   mutateReporting(
  //     {
  //       requestMethod: RequestMethod.POST,
  //       requestPayload,
  //     },
  //     {
  //       onSuccess: (res) => {
  //         console.log({ res });
  //         toast.success("Reporting", {
  //           description: res?.data?.message,
  //         });
  //         reset();
  //       },
  //       onError: (err: any) => {
  //         console.log({ err });

  //         const { message } = err.response.data;
  //         toast.error("Error", { description: message });
  //       },
  //     }
  //   );
  // };
  const processForm: SubmitHandler<ReportSchemaInputs> = async (data) => {
    console.log({ data });
    const requestPayload = {
      ...data,
      applicationType: Number(data?.applicationType),
      startDate: format(data?.startDate, "yyyy-MM-dd"),
      endDate: format(data?.endDate, "yyyy-MM-dd"),
    };

    mutateReporting(
      {
        requestMethod: RequestMethod.POST,
        requestPayload,
        responseType: "blob",
      },
      {
        onSuccess: (res) => {
          console.log({ res });

          // Check if the response contains PDF data
          if (res?.data) {
            try {
              let blob;

              // Now the response should be a proper Blob
              if (res.data instanceof Blob) {
                blob = res.data;
              }
              // Fallback for string data (shouldn't happen with responseType: 'blob')
              else if (typeof res.data === "string") {
                const uint8Array = new Uint8Array(res.data.length);
                for (let i = 0; i < res.data.length; i++) {
                  uint8Array[i] = res.data.charCodeAt(i);
                }
                blob = new Blob([uint8Array], { type: "application/pdf" });
              }
              // Method for other binary data
              else {
                blob = new Blob([res.data], { type: "application/pdf" });
              }

              // Create download link
              const url = window.URL.createObjectURL(blob);
              const link = document.createElement("a");
              link.href = url;

              // Generate filename with timestamp
              const timestamp = new Date()
                .toISOString()
                .slice(0, 19)
                .replace(/:/g, "-");
              link.download = `report_${timestamp}.pdf`;

              // Trigger download
              document.body.appendChild(link);
              link.click();

              // Cleanup
              document.body.removeChild(link);
              window.URL.revokeObjectURL(url);

              toast.success("Reporting", {
                description: "Report downloaded successfully",
              });
            } catch (error) {
              console.error("Error downloading PDF:", error);
              toast.error("Error", {
                description: "Failed to download the report",
              });
            }
          }

          reset();
        },
        onError: (err: any) => {
          console.log({ err });
          const { message } = err.response.data;
          toast.error("Error", { description: message });
        },
      },
    );
  };

  const handleReset = (): void => {
    reset();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-4">
            <div className="bg-blue-600 p-3 rounded-full">
              <FileText className="h-8 w-8 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Report Generator
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Generate comprehensive reports for your applications with
            customizable filters and export options
          </p>
        </div>

        {/* Main Form Card */}
        <div className="bg-white shadow-xl rounded-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-green-600 px-8 py-6">
            <h2 className="text-2xl font-semibold text-white flex items-center">
              <Filter className="h-6 w-6 mr-2" />
              Report Configuration
            </h2>
            <p className="text-blue-100 mt-1">
              Configure your report parameters below
            </p>
          </div>

          <form onSubmit={handleSubmit(processForm)} className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              {/* Application Type */}
              <div>
                <FloatingSelectField
                  defaultValue=""
                  label="Application Type"
                  // disabled
                  control={control}
                  options={applicationTypes}
                  name="applicationType"
                />
              </div>

              {/* File Type */}
              {/* <div>
                <FloatingSelectField
                  defaultValue=""
                  label="File Type"
                  // disabled
                  control={control}
                  options={fileTypes}
                  name="fileType"
                />
              </div> */}

              {/* Applicant Name */}
              {/* <div>
                <div>
                  <TextField
                    label="Applicant Name"
                    name="applicantName"
                    control={control}
                    iconPosition="left"
                    placeholder="Enter your applicant name"
                    className="text-black py-2"
                  />
                </div>
              </div> */}

              {/* Report Type */}
              <div>
                <FloatingSelectField
                  defaultValue=""
                  label="Report Type"
                  // disabled
                  control={control}
                  options={reportTypes}
                  name="reportType"
                />
              </div>

              {/* Start Date */}
              <div>
                <DatePickerField
                  name="startDate"
                  label="Start Date"
                  allowSameDay
                  control={control}
                  dateFormat="do MMMM, yyyy"
                />
              </div>

              {/* End Date */}
              <div>
                <DatePickerField
                  name="endDate"
                  label="End Date"
                  allowSameDay
                  control={control}
                  dateFormat="do MMMM, yyyy"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                className=" flex-1 bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800"
                type="submit"
                label="Submit"
                // onClick={handleSubmit(processForm)}
                isLoading={isPending}
              />

              <button
                type="button"
                onClick={handleReset}
                className="flex-1 sm:flex-none bg-gray-100 text-gray-700 px-6 py-2 rounded-lg font-medium hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Reset
              </button>
            </div>
          </form>
        </div>

        {/* Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          <div className="bg-white rounded-lg p-6 shadow-md border-l-4 border-blue-500">
            <h3 className="font-semibold text-gray-900 mb-2">Quick Reports</h3>
            <p className="text-sm text-gray-600">
              Generate reports in seconds with our optimized processing engine.
            </p>
          </div>
          <div className="bg-white rounded-lg p-6 shadow-md border-l-4 border-green-500">
            <h3 className="font-semibold text-gray-900 mb-2">
              Multiple Formats
            </h3>
            <p className="text-sm text-gray-600">
              Export your reports in PDF, Excel, CSV, or Word format.
            </p>
          </div>
          <div className="bg-white rounded-lg p-6 shadow-md border-l-4 border-purple-500">
            <h3 className="font-semibold text-gray-900 mb-2">Date Filtering</h3>
            <p className="text-sm text-gray-600">
              Filter data by custom date ranges for precise reporting.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
