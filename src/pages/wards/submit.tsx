import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import useAuthStore from "@/stores/user-store";
import { getWardFilter, getWardScope } from "./ward-scope";
import useGetWardActivityReports from "@/api/ward-activity/use-get-reports";
import useMutateWardActivityReport from "@/api/ward-activity/use-mutate-report";
import {
  WardActivityCategory,
  WardActivityStatus,
} from "@/api/ward-activity/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DatePickerField, TextArea } from "@/components/ui/forms";
import TextField from "@/components/ui/forms/floating-input";
import FloatingSelectField from "@/components/ui/forms/floating-select-field";
import { z } from "zod";
import {
  Calendar,
  FileText,
  CheckCircle2,
  Clock,
  AlertCircle,
} from "lucide-react";

const WardLeaderReportSchema = z.object({
  date: z.union([z.string(), z.date()]).refine((value) => {
    const parsed = new Date(value as any);
    return parsed.toString() !== "Invalid Date";
  }, "Date is required"),
  category: z.nativeEnum(WardActivityCategory, {
    required_error: "Category is required",
  }),
  title: z.string().min(1, "Title is required").max(150, "Title is too long"),
  description: z
    .string()
    .min(1, "Description is required")
    .max(1000, "Description is too long"),
  status: z.nativeEnum(WardActivityStatus, {
    required_error: "Status is required",
  }),
});

type WardLeaderReportInput = z.infer<typeof WardLeaderReportSchema>;

const statusConfig: Record<
  WardActivityStatus,
  { className: string; icon: any }
> = {
  COMPLETED: {
    className: "bg-emerald-100 text-emerald-800",
    icon: CheckCircle2,
  },
  ONGOING: { className: "bg-blue-100 text-blue-800", icon: Clock },
  NEEDS_ATTENTION: {
    className: "bg-rose-100 text-rose-800",
    icon: AlertCircle,
  },
};

const categoryOptions = Object.values(WardActivityCategory).map((item) => ({
  id: item,
  name: item.replace(/_/g, " "),
}));

const statusOptions = Object.values(WardActivityStatus).map((item) => ({
  id: item,
  name: item.replace(/_/g, " "),
}));

export default function WardSubmitPage() {
  const { createReport } = useMutateWardActivityReport();
  const scope = getWardScope(
    useAuthStore((state) => state.roles),
    useAuthStore((state) => state.wardId),
  );
  const { data, isLoading, refetch } = useGetWardActivityReports({
    wardId: getWardFilter(scope, ""),
    size: 50,
  });

  const { control, handleSubmit, reset } = useForm<WardLeaderReportInput>({
    resolver: zodResolver(WardLeaderReportSchema),
    mode: "all",
    defaultValues: {
      date: "",
      category: WardActivityCategory.SECURITY,
      title: "",
      description: "",
      status: WardActivityStatus.ONGOING,
    },
  });

  const sortedReports = useMemo(
    () =>
      [...(data?.content ?? [])].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
      ),
    [data],
  );

  const onSubmit = async (values: WardLeaderReportInput) => {
    try {
      await createReport.mutateAsync({
        payload: {
          date: format(new Date(values.date), "yyyy-MM-dd"),
          category: values.category,
          title: values.title,
          description: values.description,
          status: values.status,
        },
      });
      toast.success("Ward activity report submitted successfully");
      reset({
        date: "",
        category: WardActivityCategory.SECURITY,
        title: "",
        description: "",
        status: WardActivityStatus.ONGOING,
      });
      refetch();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to submit report");
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-6">
      <Card className="shadow-xl border-t-4 border-t-blue-600">
        <CardHeader className="pb-8 text-center">
          <CardTitle className="text-3xl font-bold text-slate-900 flex items-center justify-center gap-2">
            <FileText className="w-8 h-8 text-blue-600" />
            Submit Ward Activity
          </CardTitle>
          <p className="text-slate-500 text-lg">
            Provide a detailed report of activities, security updates, and
            progress within your ward.
          </p>
        </CardHeader>
        <CardContent>
          <form className="space-y-10" onSubmit={handleSubmit(onSubmit)}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <DatePickerField
                name="date"
                label="Date"
                control={control}
                dateFormat="yyyy-MM-dd"
                allowSameDay
              />
              <FloatingSelectField
                name="category"
                label="Category"
                control={control}
                options={categoryOptions}
                optionLabel="name"
                optionValue="id"
              />
              <TextField
                name="title"
                label="Title"
                control={control}
                placeholder="Enter activity title"
                className="text-black"
              />
              <FloatingSelectField
                name="status"
                label="Status"
                control={control}
                options={statusOptions}
                optionLabel="name"
                optionValue="id"
              />
            </div>
            <div className="space-y-4">
              <TextArea
                name="description"
                label="Description"
                control={control}
                placeholder="Describe the activity in detail..."
                className="text-black"
                rows={6}
              />
            </div>
            <div className="flex justify-center pt-6">
              <Button
                type="submit"
                label="Submit Report"
                isLoading={createReport.isPending}
                className="w-full md:w-auto px-12 py-6 text-lg font-bold bg-blue-600 hover:bg-blue-700 transition-all rounded-xl shadow-lg gap-2"
              />
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="mt-12">
        <Card className="shadow-sm border-slate-100 overflow-hidden">
          <CardHeader className="bg-slate-50/50 border-b border-slate-100">
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              <Calendar className="w-5 h-5 text-blue-600" />
              My Past Reports
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-8 text-center text-sm text-gray-500">
                Loading reports...
              </div>
            ) : sortedReports.length === 0 ? (
              <div className="p-8 text-center text-sm text-gray-500">
                No reports submitted yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-slate-600 font-medium border-b border-slate-100">
                    <tr>
                      <th className="px-6 py-3">Date</th>
                      <th className="px-6 py-3">Activity</th>
                      <th className="px-6 py-3">Category</th>
                      <th className="px-6 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {sortedReports.map((item) => {
                      const config = statusConfig[
                        item.status as WardActivityStatus
                      ] || {
                        className: "bg-slate-100 text-slate-600",
                        icon: Clock,
                      };
                      return (
                        <tr
                          key={item.id}
                          className="hover:bg-slate-50/50 transition-colors"
                        >
                          <td className="px-6 py-4 whitespace-nowrap text-slate-600">
                            {item.date &&
                            !Number.isNaN(new Date(item.date).getTime())
                              ? format(new Date(item.date), "dd MMM yyyy")
                              : "-"}
                          </td>
                          <td className="px-6 py-4">
                            <div className="font-semibold text-slate-900">
                              {item.title}
                            </div>
                            <div className="text-xs text-slate-500 line-clamp-1">
                              {item.description}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="px-2 py-1 rounded-md bg-slate-100 text-slate-600 text-xs font-medium">
                              {item.category.replace(/_/g, " ")}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${config.className}`}
                            >
                              <config.icon className="w-3 h-3" />
                              {item.status.replace(/_/g, " ")}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
