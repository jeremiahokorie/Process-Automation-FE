import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import useGetWardActivityReports from "@/api/ward-activity/use-get-reports";
import useMutateWardActivityReport from "@/api/ward-activity/use-mutate-report";
import {
  WardActivityCategory,
  WardActivityStatus,
} from "@/api/ward-activity/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DatePickerField } from "@/components/ui/forms";
import TextField from "@/components/ui/forms/floating-input";
import FloatingSelectField from "@/components/ui/forms/floating-select-field";
import { z } from "zod";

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

const statusClasses: Record<WardActivityStatus, string> = {
  COMPLETED: "bg-green-100 text-green-800",
  ONGOING: "bg-blue-100 text-blue-800",
  NEEDS_ATTENTION: "bg-red-100 text-red-800",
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
  const {
    data: reports = [],
    isLoading,
    refetch,
  } = useGetWardActivityReports();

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
      [...reports].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
      ),
    [reports],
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
    <div className="p-3 sm:p-4 md:p-6 space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg sm:text-xl">
            Submit Ward Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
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

            <TextField
              name="description"
              label="Description"
              control={control}
              placeholder="Describe the activity"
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

            <Button
              type="submit"
              label="Submit Report"
              isLoading={createReport.isPending}
              className="w-full bg-green-700 text-white hover:bg-green-800"
            />
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base sm:text-lg">
            My Past Reports
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-sm text-gray-500">Loading reports...</p>
          ) : sortedReports.length === 0 ? (
            <p className="text-sm text-gray-500">No reports submitted yet.</p>
          ) : (
            <div className="space-y-3">
              {sortedReports.map((item) => (
                <div
                  key={item.id}
                  className="rounded-md border p-3 flex flex-col gap-2 bg-white"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-gray-800">{item.title}</p>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${statusClasses[item.status]}`}
                    >
                      {item.status.replace(/_/g, " ")}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">{item.description}</p>
                  <div className="text-xs text-gray-500 flex flex-wrap gap-3">
                    <span>
                      Date: {format(new Date(item.date), "dd MMM yyyy")}
                    </span>
                    <span>Category: {item.category.replace(/_/g, " ")}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
