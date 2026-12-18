import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { format, parseISO } from "date-fns";
import { useForm } from "react-hook-form";
import useGetFees from "@/api/payment/use-get-fees";
import { ReportFilters, ReportSource } from "@/api/reporting/types";
import useAccess from "@/hooks/use-access";
import useGetAllUsers from "@/api/users/use-get-all-users";
import { Button } from "@/components/ui/button";
import {
  DatePickerField,
  FloatingSelectField,
  ReactSelect,
} from "@/components/ui/forms";
import { ReportSchema, ReportSchemaInputs } from "@/validations/report-schema";
import {
  ALL,
  getSourceOptions,
  PAYMENT_STATUSES,
  REPORT_SOURCES,
  toReportFilters,
} from "./report-filters";

const MAX_USER_OPTIONS = 50;

const toOptions = (values: string[]) => [
  { value: ALL, label: "All" },
  ...values.map((value) => ({ value, label: value.replace(/_/g, " ") })),
];

const toDate = (date?: string) => (date ? parseISO(date) : null);
const fromDate = (date: Date | null) =>
  date ? format(date, "yyyy-MM-dd") : undefined;

interface IProps {
  /** The last generated report's filters, from the URL. */
  filters: ReportFilters | null;
  isAdmin: boolean;
  onGenerate: (filters: ReportFilters) => void;
}

export default function ReportFilterForm({
  filters,
  isAdmin,
  onGenerate,
}: IProps) {
  const { can } = useAccess();
  const canChooseUser = isAdmin && can("USER_R");
  const [userSearch, setUserSearch] = useState("");
  const { data: fees } = useGetFees();
  const { data: users, isLoading, isError } = useGetAllUsers(canChooseUser);

  const userOptions = useMemo(
    () =>
      (users ?? []).map(({ id, firstName, lastName, email }) => ({
        value: String(id),
        label: `${[firstName, lastName].filter(Boolean).join(" ")} (${email ?? `user ${id}`})`,
      })),
    [users],
  );
  // Showing every user at once would freeze the menu.
  const visibleUsers = useMemo(() => {
    const search = userSearch.trim().toLowerCase();
    return userOptions
      .filter(({ label }) => label.toLowerCase().includes(search))
      .slice(0, MAX_USER_OPTIONS);
  }, [userOptions, userSearch]);

  const userId = filters?.userId;
  const { control, handleSubmit, setValue, watch } =
    useForm<ReportSchemaInputs>({
      resolver: zodResolver(ReportSchema),
      // Follows the URL, so the browser's back button restores the filters too.
      values: {
        source: filters?.source ?? "APPLICATIONS",
        status: filters?.status ?? ALL,
        serviceType: filters?.serviceType ?? ALL,
        paymentStatus: filters?.paymentStatus ?? ALL,
        user: userId ? { value: userId, label: `User ${userId}` } : null,
        startDate: toDate(filters?.startDate),
        endDate: toDate(filters?.endDate),
      },
    });
  const source = watch("source") as ReportSource;
  const config = REPORT_SOURCES[source] ?? REPORT_SOURCES.APPLICATIONS;

  useEffect(() => {
    const subscription = watch((_, { name }) => {
      // Each report has its own statuses.
      if (name === "source") setValue("status", ALL);
    });
    return () => subscription.unsubscribe();
  }, [watch, setValue]);

  const serviceOptions = useMemo(
    () => [
      { value: ALL, label: "All" },
      ...(fees ?? []).map(({ serviceType, name }) => ({
        value: serviceType,
        label: name,
      })),
    ],
    [fees],
  );

  const processForm = ({
    user,
    startDate,
    endDate,
    ...rest
  }: ReportSchemaInputs) => {
    const next = toReportFilters(
      {
        ...rest,
        startDate: fromDate(startDate),
        endDate: fromDate(endDate),
        userId: user?.value,
      },
      isAdmin,
    );
    if (next) onGenerate(next);
  };

  return (
    <form
      onSubmit={handleSubmit(processForm)}
      className="rounded-md border bg-white p-6"
    >
      <div className="grid grid-cols-1 items-end gap-x-6 gap-y-2 md:grid-cols-2 lg:grid-cols-3">
        <FloatingSelectField
          name="source"
          label="Report"
          control={control}
          options={getSourceOptions(isAdmin)}
        />
        <FloatingSelectField
          key={source}
          name="status"
          label="Status"
          control={control}
          options={toOptions(config.statuses)}
        />
        {config.hasServiceType && (
          <FloatingSelectField
            name="serviceType"
            label="Service"
            control={control}
            options={serviceOptions}
          />
        )}
        {config.hasPaymentStatus && (
          <FloatingSelectField
            name="paymentStatus"
            label="Payment"
            control={control}
            options={toOptions(PAYMENT_STATUSES)}
          />
        )}
        <div className="mb-4">
          <DatePickerField
            name="startDate"
            label="From"
            control={control}
            dateFormat="do MMMM, yyyy"
          />
        </div>
        <div className="mb-4">
          <DatePickerField
            name="endDate"
            label="To"
            control={control}
            dateFormat="do MMMM, yyyy"
          />
        </div>
        {canChooseUser && (
          <div className="mb-4">
            <ReactSelect
              name="user"
              label="Applicant"
              control={control}
              options={visibleUsers}
              isLoading={isLoading}
              isDisabled={isError}
              placeholder={
                isError ? "The list of users is not available" : "Everyone"
              }
              onInputChange={setUserSearch}
              filterOption={null}
              // A user from the URL has only an id until the list arrives.
              getOptionLabel={(option: any) =>
                userOptions.find(({ value }) => value === option.value)
                  ?.label ?? option.label
              }
            />
          </div>
        )}
      </div>
      <Button type="submit" label="Generate report" />
    </form>
  );
}
