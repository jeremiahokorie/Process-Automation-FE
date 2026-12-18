import { useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import QueryKeys from "@/api/query-keys";
import { ReportFilters } from "@/api/reporting/types";
import useAccess from "@/hooks/use-access";
import ReportFilterForm from "./report-filter-form";
import { toReportFilters } from "./report-filters";
import ReportResults from "./report-results";

/**
 * One page for applicants and admins. The API decides whose records a report
 * holds; their permissions only decide which reports and filters are offered. The URL
 * holds the last generated report's filters.
 */
export default function ReportsPage() {
  const isAdmin = useAccess().can("REPORT_GEN");
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMemo(
    () => toReportFilters(Object.fromEntries(searchParams), isAdmin),
    [searchParams, isAdmin],
  );

  const generate = (next: ReportFilters) => {
    if (JSON.stringify(next) === JSON.stringify(filters)) {
      // The same report again: fetch it afresh.
      queryClient.invalidateQueries({
        queryKey: [QueryKeys.GET_REPORT_PREVIEW],
      });
      return;
    }
    setSearchParams({ ...next });
  };

  return (
    <div className="space-y-6 p-6">
      <section>
        <h2 className="text-2xl font-semibold">
          {isAdmin ? "Reports" : "My reports"}
        </h2>
        <p className="text-slate-500">
          {isAdmin
            ? "View, print or download records from every service."
            : "View, print or download your applications and payments."}
        </p>
      </section>
      <ReportFilterForm
        filters={filters}
        isAdmin={isAdmin}
        onGenerate={generate}
      />
      {filters && (
        <ReportResults
          key={JSON.stringify(filters)}
          filters={filters}
          isAdmin={isAdmin}
        />
      )}
    </div>
  );
}
