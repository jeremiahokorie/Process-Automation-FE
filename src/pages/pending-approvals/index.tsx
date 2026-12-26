import { useQueryClient } from "@tanstack/react-query";
import { ColumnDef, PaginationState } from "@tanstack/react-table";
import { AlertTriangle, FileSearch } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import type {
  Inspection,
  InspectionPage,
  WaitingOn,
} from "@/api/inspection/types";
import useGetPendingApproval from "@/api/inspection/use-get-pending-approval";
import useGetPendingApprovalSummary from "@/api/inspection/use-get-pending-approval-summary";
import useGetPermissions from "@/api/roles/use-get-permissions";
import useGetRoles from "@/api/roles/use-get-roles";
import useGetAllUsers from "@/api/users/use-get-all-users";
import QueryKeys from "@/api/query-keys";
import { OverriddenBadge } from "@/components/approval/override-info";
import DescriptionText from "@/components/declaration/description-text";
import PaymentStatusBadge from "@/components/payment/payment-status-badge";
import { Button } from "@/components/ui/button";
import DataTableSSR from "@/components/ui/table/datatable-ssr";
import StatusText from "@/components/ui/table/status-text";
import useAccess from "@/hooks/use-access";
import { getErrorMessage } from "@/lib/api-error";
import {
  DELAY_DAYS,
  fullMoment,
  isDelayed,
  pendingOn,
  WhoCanAct,
  whoCanAct,
  waitedFor,
  waitingSince,
} from "@/lib/approval-pipeline";
import { cn } from "@/lib/utils";
import OverrideDialog from "./override-dialog";

type Tile = "ALL" | WaitingOn;

const FORBIDDEN =
  "Only a global admin can see or override applications pending approval";

const isForbidden = (error: unknown) =>
  (error as any)?.response?.status === 403;

/**
 * Global admins: paid applications not yet decided, longest waiting first
 * (the API's order), with an override that decides one in a single step.
 */
export default function PendingApprovalsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { isGlobalAdmin } = useAccess();
  const [tile, setTile] = useState<Tile>("ALL");
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 20,
  });
  const [overriding, setOverriding] = useState<Inspection | null>(null);

  const summary = useGetPendingApprovalSummary(isGlobalAdmin);
  const params = useMemo(
    () => ({
      page: pagination.pageIndex,
      size: pagination.pageSize,
      ...(tile === "ALL" ? {} : { waitingOn: tile }),
    }),
    [pagination, tile],
  );
  const list = useGetPendingApproval(params, isGlobalAdmin);

  // Who can take each request: the API assigns none, so work it out from
  // everyone's roles and those roles' permissions.
  const { data: users } = useGetAllUsers(isGlobalAdmin);
  const { data: roles } = useGetRoles(isGlobalAdmin);
  const { data: permissions } = useGetPermissions();
  const who = useMemo<WhoCanAct | undefined>(
    () =>
      users && roles && permissions
        ? whoCanAct(users, roles, permissions)
        : undefined,
    [users, roles, permissions],
  );

  // A new tile starts again from the first page.
  useEffect(() => {
    setPagination((current) => ({ ...current, pageIndex: 0 }));
  }, [tile]);

  const reload = () => {
    queryClient.invalidateQueries({
      queryKey: [QueryKeys.GET_PENDING_APPROVAL],
    });
    queryClient.invalidateQueries({
      queryKey: [QueryKeys.GET_PENDING_APPROVAL_SUMMARY],
    });
    queryClient.invalidateQueries({ queryKey: [QueryKeys.GET_INSPECTION] });
  };

  const leave = (message: string) => {
    toast.error(message || FORBIDDEN);
    setOverriding(null);
    navigate("/dashboard", { replace: true });
  };

  // The role may have been removed since the menu was shown.
  const forbidden = isForbidden(summary.error) || isForbidden(list.error);
  useEffect(() => {
    if (forbidden) {
      leave(
        getErrorMessage(
          isForbidden(list.error) ? list.error : summary.error,
          FORBIDDEN,
        ),
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [forbidden]);

  const onDecided = (updated: Inspection) => {
    setOverriding(null);
    toast.success(
      updated.status === "REJECTED"
        ? "Application rejected by override"
        : "Application approved by override",
    );
    // Take the row out at once; the reload then brings the next one in.
    queryClient.setQueryData<InspectionPage>(
      [QueryKeys.GET_PENDING_APPROVAL, params],
      (page) =>
        page && {
          ...page,
          content: page.content.filter(({ id }) => id !== updated.id),
          totalElements: Math.max(0, page.totalElements - 1),
        },
    );
    reload();
  };

  const onConflict = (message: string) => {
    toast.error(message);
    setOverriding(null);
    reload();
  };

  const tiles: { value: Tile; label: string; count?: number }[] = [
    { value: "ALL", label: "All", count: summary.data?.total },
    {
      value: "OFFICER",
      label: "Waiting on an officer",
      count: summary.data?.waitingOnOfficer,
    },
    {
      value: "SUPERADMIN",
      label: "Waiting on a super admin",
      count: summary.data?.waitingOnSuperAdmin,
    },
  ];

  const columns = useMemo<ColumnDef<Inspection>[]>(
    () => [
      {
        id: "reference",
        header: "Reference",
        cell: ({ row }) => (
          <span className="whitespace-nowrap font-mono text-sm">
            {row.original.trackingReference || "—"}
          </span>
        ),
      },
      {
        id: "applicant",
        header: "Applicant",
        cell: ({ row }) => (
          <div className="min-w-32">
            <p className="font-medium">{row.original.applicantName}</p>
            <DescriptionText
              value={row.original.description}
              truncate
              className="max-w-xs text-xs"
            />
          </div>
        ),
      },
      {
        id: "service",
        header: "Service and type",
        cell: ({ row }) => (
          <div className="max-w-44">
            <p className="break-words">
              {row.original.sourceService?.replace(/_/g, " ")}
            </p>
            <p className="text-xs text-slate-500">
              {row.original.applicationType}
            </p>
          </div>
        ),
      },
      {
        id: "status",
        header: "Status and payment",
        cell: ({ row }) => (
          <div className="flex flex-col items-start gap-1 text-sm font-semibold">
            <StatusText status={row.original.status} />
            <PaymentStatusBadge status={row.original.paymentStatus} />
            <OverriddenBadge inspection={row.original} />
          </div>
        ),
      },
      {
        id: "pendingOn",
        header: "Pending on",
        cell: ({ row }) => {
          const { title, names } = pendingOn(row.original, who);
          const shown = names.slice(0, 2);
          const more = names.length - shown.length;
          return (
            <div className="min-w-36 max-w-52" title={names.join(", ")}>
              <p className="text-xs text-slate-500">{title}</p>
              {names.length > 0 ? (
                <p className="font-medium text-slate-900">
                  {shown.join(", ")}
                  {more > 0 && (
                    <span className="text-slate-500"> +{more} more</span>
                  )}
                </p>
              ) : (
                <p className="text-slate-400">
                  {who ? "Nobody holds this role yet" : "Loading…"}
                </p>
              )}
            </div>
          );
        },
      },
      {
        id: "waiting",
        header: "Waiting since",
        cell: ({ row }) => {
          const since = waitingSince(row.original);
          const late = isDelayed(since);
          return (
            <span
              title={fullMoment(since)}
              className={cn(
                "inline-flex items-center gap-1 whitespace-nowrap font-medium",
                late
                  ? "rounded bg-red-50 px-2 py-0.5 text-red-700"
                  : "text-slate-800",
              )}
            >
              {late && <AlertTriangle size={14} />}
              {waitedFor(since)}
            </span>
          );
        },
      },
      {
        id: "action",
        header: "",
        cell: ({ row }) => (
          <div className="flex items-center justify-end gap-3">
            <Link
              to={`/inspection/${row.original.id}/review`}
              title="Summary: everything submitted"
              className="rounded p-1 text-blue-600 hover:bg-blue-50"
            >
              <FileSearch size={18} />
              <span className="sr-only">Summary</span>
            </Link>
            <Button
              type="button"
              size="sm"
              variant="outline"
              label="Override"
              onClick={() => setOverriding(row.original)}
            />
          </div>
        ),
      },
    ],
    [who],
  );

  const page = list.data;
  const content = page?.content ?? [];
  const otherError =
    !forbidden && (list.error || summary.error)
      ? getErrorMessage(list.error || summary.error)
      : "";

  return (
    <div className="space-y-6">
      <section className="my-5 rounded bg-gray-100 p-4">
        <h2 className="text-2xl font-semibold">Pending approvals</h2>
        <p className="text-sm text-slate-600">
          Paid applications not yet decided, longest waiting first. Rows waiting
          more than {DELAY_DAYS} days are highlighted.
        </p>
      </section>

      <div className="grid gap-3 sm:grid-cols-3" role="group" aria-label="Show">
        {tiles.map(({ value, label, count }) => (
          <button
            key={value}
            type="button"
            aria-pressed={tile === value}
            onClick={() => setTile(value)}
            className={cn(
              "rounded-lg border bg-white p-4 text-left shadow-sm transition-colors hover:border-blue-300",
              tile === value && "border-blue-600 ring-2 ring-blue-600",
            )}
          >
            <p className="text-sm text-slate-500">{label}</p>
            <p className="text-3xl font-bold text-slate-900">
              {count ?? (summary.isLoading ? "…" : "—")}
            </p>
          </button>
        ))}
      </div>

      {otherError && (
        <p
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {otherError}{" "}
          <button type="button" className="underline" onClick={reload}>
            Try again
          </button>
        </p>
      )}

      {!list.isLoading && !list.error && content.length === 0 ? (
        <p className="rounded-lg border bg-white p-8 text-center text-slate-500">
          No applications are waiting for approval
        </p>
      ) : (
        <DataTableSSR
          data={content}
          columns={columns}
          pageCount={page?.totalPages ?? 0}
          totalRecords={page?.totalElements ?? 0}
          isLoading={list.isLoading}
          isSearchable={false}
          pagination={pagination}
          setPagination={setPagination}
          pageSizeOptions={[10, 20, 50, 100]}
        />
      )}

      <OverrideDialog
        inspection={overriding}
        onClose={() => setOverriding(null)}
        onDecided={onDecided}
        onConflict={onConflict}
        onForbidden={leave}
      />
    </div>
  );
}
