import { useMemo, useState } from "react";
import {
  ColumnDef,
  PaginationState,
  VisibilityState,
} from "@tanstack/react-table";
import { Download, FileSpreadsheet, Printer } from "lucide-react";
import { ReportCell, ReportFilters, ReportFormat } from "@/api/reporting/types";
import useGetReportPreview from "@/api/reporting/use-get-report-preview";
import StatusBadge from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import DataTableSSR from "@/components/ui/table/datatable-ssr";
import useFileAction from "@/hooks/use-file-action";
import { getErrorMessage } from "@/lib/api-error";
import { downloadFile, openFile } from "@/lib/download-utils";
import { Link } from "react-router-dom";
import useAccess from "@/hooks/use-access";
import {
  demandNoticeRef,
  formatCell,
  formatTotal,
  isMoney,
  isStatus,
} from "./format-cell";
import { REPORT_SOURCES } from "./report-filters";

const DOWNLOAD_URL = `/api/reporting/download`;
const PRINT = "PRINT";
const EXTENSIONS: Record<ReportFormat, string> = {
  PDF: "pdf",
  EXCEL: "xlsx",
  CSV: "csv",
};

/** For a response without a message of its own. */
const getFallbackMessage = (error: any) =>
  error?.response?.status === 422
    ? "This report has more than 10,000 records. Choose a shorter date range."
    : "Could not load the report.";

interface IProps {
  filters: ReportFilters;
  isAdmin: boolean;
}

/** One generated report. Give it a new key for new filters, to start at page 1. */
export default function ReportResults({ filters, isAdmin }: IProps) {
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 20,
  });
  const { runFileAction, pendingKey } = useFileAction();
  const { canOpen } = useAccess();
  const staffNotices = canOpen("/demand-notices");
  const { data, isLoading, isFetching, error, refetch } = useGetReportPreview(
    filters,
    pagination.pageIndex,
    pagination.pageSize,
  );

  const columns = useMemo<ColumnDef<ReportCell[]>[]>(
    () =>
      (data?.columns ?? []).map((name, index) => {
        const isNumeric =
          isMoney(name) ||
          data?.rows.some((row) => typeof row[index] === "number");
        return {
          id: `${index}-${name}`,
          header: name,
          accessorFn: (row) => row[index],
          meta: { className: isNumeric ? "text-right" : undefined },
          cell: ({ row }) => {
            const value = row.original[index];
            const notice = demandNoticeRef(
              data?.columns ?? [],
              row.original,
              index,
            );
            if (notice) {
              return (
                <Link
                  to={
                    staffNotices
                      ? `/demand-notices?search=${encodeURIComponent(notice)}`
                      : `/my-demand-notices/${encodeURIComponent(notice)}`
                  }
                  className="text-blue-600 underline"
                >
                  {notice}
                </Link>
              );
            }
            return isStatus(name) && value ? (
              <StatusBadge status={String(value)} />
            ) : (
              formatCell(name, value)
            );
          },
        };
      }),
    [data, staffNotices],
  );

  if (error) {
    return (
      <div className="flex flex-col items-center space-y-4 py-20 text-center">
        <p className="text-slate-500" role="alert">
          {getErrorMessage(error, getFallbackMessage(error))}
        </p>
        <Button onClick={() => refetch()} disabled={isFetching}>
          Try again
        </Button>
      </div>
    );
  }

  const title = data?.title ?? REPORT_SOURCES[filters.source].title;
  const isEmpty = data?.totalElements === 0;
  const isDisabled = !data || isEmpty || !!pendingKey;

  const getRequest = (format: ReportFormat) => ({
    params: { ...filters, format },
    fallbackName: `${filters.source.toLowerCase()}-report.${EXTENSIONS[format]}`,
  });
  const download = (format: ReportFormat) =>
    runFileAction(
      format,
      () => downloadFile(DOWNLOAD_URL, getRequest(format)),
      "Could not prepare the file. Please try again.",
    );
  const print = () =>
    runFileAction(
      PRINT,
      () => openFile(DOWNLOAD_URL, getRequest("PDF")),
      "Could not prepare the file. Please try again.",
    );
  const buttonProps = (key: string) => ({
    type: "button" as const,
    disabled: isDisabled,
    isLoading: pendingKey === key,
    loadingText: "Preparing",
  });

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-xl font-semibold">{title}</h3>
        <div className="flex flex-wrap gap-2">
          <Button
            {...buttonProps("PDF")}
            label="Download PDF"
            icon={Download}
            onClick={() => download("PDF")}
          />
          <Button
            {...buttonProps("EXCEL")}
            variant="outline"
            label="Download Excel"
            icon={FileSpreadsheet}
            onClick={() => download("EXCEL")}
          />
          <Button
            {...buttonProps(PRINT)}
            variant="outline"
            label="Print"
            icon={Printer}
            onClick={print}
          />
          {isAdmin && (
            <Button
              {...buttonProps("CSV")}
              variant="ghost"
              label="CSV"
              onClick={() => download("CSV")}
            />
          )}
        </div>
      </div>

      {data && Object.keys(data.totals ?? {}).length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Object.entries(data.totals).map(([name, value]) => (
            <Card key={name}>
              <CardContent className="p-4">
                <p className="text-sm text-slate-500">{name}</p>
                <p className="text-2xl font-bold">{formatTotal(name, value)}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {isEmpty ? (
        <p className="rounded-md border py-20 text-center text-slate-500">
          No records match these filters
        </p>
      ) : (
        <DataTableSSR
          data={data?.rows ?? []}
          columns={columns}
          pageCount={data?.totalPages}
          totalRecords={data?.totalElements}
          isLoading={isLoading}
          isSearchable={false}
          pagination={pagination}
          setPagination={setPagination}
          pageSizeOptions={[10, 20, 50, 100]}
          columnVisibility={columnVisibility}
          setColumnVisibility={setColumnVisibility}
        />
      )}
    </section>
  );
}
