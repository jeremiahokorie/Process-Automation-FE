import React, { useState } from "react";
import {
  FileText,
  Calendar,
  Layers,
  Search,
  AlertCircle,
  Download,
} from "lucide-react";
import {
  applicationTypes,
  reportStatuses,
  reportExportFormats
} from "@/lib/constants";
import { SubmitHandler, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { DatePickerField } from "@/components/ui/forms";
import { ReportSchema, ReportSchemaInputs } from "@/validations/report-schema";
import useMutateReporting from "@/api/reporting/use-mutate-reporting";
import { toast } from "sonner";
import { format } from "date-fns";
import { motion } from "framer-motion";
import FloatingSelectField from "@/components/ui/forms/floating-select-field";
import { downloadFile } from "@/lib/download-utils";
import AuthHTTP from "@/lib/http-client";

export default function ReportGeneratorPage(): JSX.Element {
  const [exportFormat, setExportFormat] = useState("JSON");

  const { control, handleSubmit, reset } = useForm<ReportSchemaInputs>({
    resolver: zodResolver(ReportSchema),
    defaultValues: {
      mda: "",
      status: "",
      exportFormat: "JSON",
      startDate: "" as any,
      endDate: "" as any,
    },
  });

  const { mutateAsync: mutateReporting, isPending } = useMutateReporting();

  const processForm: SubmitHandler<ReportSchemaInputs> = async (data) => {
    const params: any = {
      source: data.mda,
      status: data.status || undefined,
      format: data.exportFormat,
      startDate: data.startDate ? format(new Date(data.startDate), "yyyy-MM-dd") : undefined,
      endDate: data.endDate ? format(new Date(data.endDate), "yyyy-MM-dd") : undefined,
      userId: data.userId || undefined,
    };

    Object.keys(params).forEach(key => {
      if (params[key] === undefined || params[key] === null) {
        delete params[key];
      }
    });

    try {
      const fileName = `Report_${data.mda}_${format(new Date(), "yyyyMMdd_HHmmss")}.${data.exportFormat.toLowerCase()}`;

      await downloadFile(AuthHTTP, `/api/reporting/spool?${new URLSearchParams(params).toString()}`, fileName);

      toast.success("Report Generated", {
        description: `Your ${data.exportFormat} report has been downloaded successfully.`,
      });
      reset();
    } catch (error: any) {
      const message = error.response?.data?.message || "An error occurred while generating the report";
      toast.error("Reporting Error", { description: message });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="inline-flex items-center justify-center p-3 bg-blue-600 rounded-2xl text-white mb-4 shadow-lg shadow-blue-200"
          >
            <FileText className="h-8 w-8" />
          </motion.div>
          <h1 className="text-4xl font-extrabold text-slate-900 mb-3 tracking-tight">
            Intelligence Reporting Center
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Generate comprehensive data exports for Ministry of Commerce, BasePA, Lands, and Ward activities.
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white shadow-2xl rounded-3xl overflow-hidden border border-slate-100"
        >
          <div className="bg-slate-900 p-8 text-white">
            <div className="flex items-center gap-3 mb-2">
              <Layers className="w-6 h-6 text-blue-400" />
              <h2 className="text-2xl font-bold">Reporting Configuration</h2>
            </div>
            <p className="text-slate-400 text-sm">Set your parameters to generate the required data export.</p>
          </div>

          <form onSubmit={handleSubmit(processForm)} className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 mb-10">
              <div className="space-y-2">
                <FloatingSelectField
                  label="Select Department/MDA"
                  name="mda"
                  control={control}
                  options={applicationTypes}
                  optionLabel="label"
                  optionValue="value"
                />
              </div>

              <div className="space-y-2">
                <FloatingSelectField
                  label="Application Status"
                  name="status"
                  control={control}
                  options={reportStatuses}
                  optionLabel="label"
                  optionValue="value"
                />
              </div>

              <div className="space-y-2">
                <DatePickerField
                  name="startDate"
                  label="From Date"
                  allowSameDay
                  control={control}
                  dateFormat="do MMMM, yyyy"
                />
              </div>

              <div className="space-y-2">
                <DatePickerField
                  name="endDate"
                  label="To Date"
                  allowSameDay
                  control={control}
                  dateFormat="do MMMM, yyyy"
                />
              </div>
            </div>

            <div className="mb-10 p-6 bg-slate-50 rounded-2xl border border-slate-100">
              <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider mb-4 flex items-center gap-2">
                <Download className="w-4 h-4" />
                Export Format
              </h3>
              <div className="grid grid-cols-3 gap-3">
                {reportExportFormats.map((fmt) => (
                  <div
                    key={fmt.value}
                    onClick={() => {
                      control._formValues.exportFormat = fmt.value;
                      setExportFormat(fmt.value);
                    }}
                    className={`cursor-pointer p-3 rounded-lg border-2 transition-all text-center ${
                      exportFormat === fmt.value
                        ? "border-blue-600 bg-blue-50 text-blue-700 shadow-sm"
                        : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                    }`}
                  >
                    <p className="font-bold text-xs">{fmt.label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                className="flex-1 bg-blue-600 text-white hover:bg-blue-700 h-14 text-lg font-bold rounded-2xl transition-all shadow-lg shadow-blue-200"
                type="submit"
                label="Generate & Download Report"
                isLoading={isPending}
              />
              <button
                type="button"
                onClick={reset}
                className="sm:flex-none px-8 py-4 rounded-2xl font-bold text-slate-500 hover:bg-slate-100 transition-colors"
              >
                Clear Filters
              </button>
            </div>
          </form>
        </motion.div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-start gap-4 p-4 bg-white rounded-2xl border border-slate-100">
            <div className="p-2 bg-amber-100 text-amber-600 rounded-lg">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900">Authorized Access</h4>
              <p className="text-xs text-slate-500">Only authenticated officials can generate reports.</p>
            </div>
          </div>
          <div className="flex items-start gap-4 p-4 bg-white rounded-2xl border border-slate-100">
            <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900">Custom Ranges</h4>
              <p className="text-xs text-slate-500">Filter data by any specific start and end date.</p>
            </div>
          </div>
          <div className="flex items-start gap-4 p-4 bg-white rounded-2xl border border-slate-100">
            <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg">
              <Search className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900">Deep Analytics</h4>
              <p className="text-xs text-slate-500">Generate reports for all available government services.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
