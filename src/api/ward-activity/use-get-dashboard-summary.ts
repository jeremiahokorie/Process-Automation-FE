import { useQuery } from "@tanstack/react-query";
import QueryKeys from "@/api/query-keys";
import AuthHTTP from "@/lib/http-client";
import { WardActivitySummaryItem } from "./types";

interface DashboardSummaryResponse {
  reportsPerWard?: Array<{ wardId?: string; wardName?: string; count?: number } | unknown[]>;
  needsAttentionPerWard?: Array<{ wardId?: string; wardName?: string; count?: number } | unknown[]>;
}

const url = "/dashboard/summary";

export default function useGetWardActivitySummary() {
  return useQuery({
    queryKey: [QueryKeys.GET_WARD_ACTIVITY_SUMMARY],
    queryFn: async (): Promise<WardActivitySummaryItem[]> => {
      try {
        const res = await AuthHTTP.get<DashboardSummaryResponse>(url);
        const payload = res?.data ?? {};

        const reportRows = Array.isArray(payload.reportsPerWard) ? payload.reportsPerWard : [];
        const flaggedRows = Array.isArray(payload.needsAttentionPerWard)
          ? payload.needsAttentionPerWard
          : [];

        const flaggedMap = new Map<string, number>();
        flaggedRows.forEach((row) => {
          const wardId = Array.isArray(row) ? String(row[0] ?? "") : String((row as any)?.wardId ?? "");
          const countRaw = Array.isArray(row) ? row[2] : (row as any)?.count;
          const count = Number(countRaw ?? 0);
          if (wardId) flaggedMap.set(wardId, Number.isNaN(count) ? 0 : count);
        });

        return reportRows
          .map((row) => {
            const wardId = Array.isArray(row) ? String(row[0] ?? "") : String((row as any)?.wardId ?? "");
            const wardName = Array.isArray(row) ? String(row[1] ?? "") : String((row as any)?.wardName ?? "");
            const countRaw = Array.isArray(row) ? row[2] : (row as any)?.count;
            const reportCount = Number(countRaw ?? 0);

            if (!wardId) return null;

            return {
              wardId,
              wardName: wardName || wardId,
              reportCount: Number.isNaN(reportCount) ? 0 : reportCount,
              flaggedCount: flaggedMap.get(wardId) ?? 0,
            } as WardActivitySummaryItem;
          })
          .filter(Boolean) as WardActivitySummaryItem[];
      } catch (error) {
        return Promise.reject(error);
      }
    },
  });
}
