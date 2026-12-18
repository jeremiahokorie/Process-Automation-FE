import { useMemo } from "react";
import { paginate } from "@/lib/client-filter";

interface Page<T> {
  content?: T[];
  totalPages?: number;
  totalElements?: number;
}

interface Options<T> {
  /** The server's page, used while no filter is on. */
  page?: Page<T>;
  /** Every record, loaded only while a filter is on. */
  all?: Page<T>;
  isFiltering: boolean;
  keep: (row: T) => boolean;
  pageIndex: number;
  pageSize: number;
}

/** The rows and page count for a table, from the server's page or the filtered full list. */
export default function useClientFilter<T>({
  page,
  all,
  isFiltering,
  keep,
  pageIndex,
  pageSize,
}: Options<T>) {
  const filtered = useMemo(
    () => (isFiltering ? (all?.content ?? []).filter(keep) : []),
    [all, isFiltering, keep],
  );

  if (!isFiltering) {
    return {
      rows: page?.content ?? [],
      pageCount: page?.totalPages ?? 0,
      totalRecords: page?.totalElements ?? 0,
    };
  }
  return {
    rows: paginate(filtered, pageIndex, pageSize),
    pageCount: Math.ceil(filtered.length / pageSize),
    totalRecords: filtered.length,
  };
}

/**
 * Rows and page count for an API that returns one plain list, not pages:
 * filtering and paging both happen here.
 */
export function useListFilter<T>(
  list: T[] | undefined,
  options: Pick<Options<T>, "keep" | "pageIndex" | "pageSize">,
) {
  const all = useMemo(
    () => ({ content: Array.isArray(list) ? list : [] }),
    [list],
  );
  return useClientFilter<T>({ ...options, all, isFiltering: true });
}
