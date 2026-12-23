import { useCallback, useEffect, useMemo, useState } from "react";
import { PaginationState } from "@tanstack/react-table";
import { ALL, matchesSearch, SearchField } from "@/lib/client-filter";

interface Options<T> {
  /** Fields the search box looks in. Keep the array stable (module level). */
  fields: SearchField<T>[];
  /** Leave false when the API already filters by status. */
  filterStatusLocally?: boolean;
  initialPageSize?: number;
  /** More dropdown filters, by name: what each compares with its chosen value. */
  filterBy?: Record<string, (row: T) => unknown>;
  /** Starting values, such as filters from the page's URL. */
  initialStatus?: string;
  initialSearch?: string;
  initialFilters?: Record<string, string>;
}

/**
 * Paging, status filter and search state for a table. Changing a filter goes
 * back to the first page; `keep` tells whether a row passes the filters.
 */
export default function useTableFilters<T extends { status?: unknown }>({
  fields,
  filterStatusLocally = true,
  initialPageSize = 10,
  filterBy,
  initialStatus = ALL,
  initialSearch = "",
  initialFilters = {},
}: Options<T>) {
  const [{ pageIndex, pageSize }, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: initialPageSize,
  });
  const [status, setStatus] = useState(initialStatus);
  const [search, setSearch] = useState(initialSearch);
  const [chosen, setChosen] = useState<Record<string, string>>(initialFilters);
  const setFilter = useCallback(
    (name: string, value: string) =>
      setChosen((current) => ({ ...current, [name]: value })),
    [],
  );
  const active = useMemo(
    () =>
      Object.entries(chosen).filter(
        ([name, value]) => value !== ALL && filterBy?.[name],
      ),
    [chosen, filterBy],
  );

  useEffect(() => {
    setPagination((current) => ({ ...current, pageIndex: 0 }));
  }, [status, search, chosen]);

  const pagination = useMemo(
    () => ({ pageIndex, pageSize }),
    [pageIndex, pageSize],
  );

  const keep = useCallback(
    (row: T) =>
      (!filterStatusLocally || status === ALL || row.status === status) &&
      active.every(
        ([name, value]) => String(filterBy![name](row) ?? "") === value,
      ) &&
      matchesSearch(row, search, fields),
    [active, fields, filterBy, filterStatusLocally, search, status],
  );

  return {
    pagination,
    pageIndex,
    pageSize,
    setPagination,
    status,
    setStatus,
    /** The status to send to an API that filters by it, or undefined for all. */
    apiStatus: status === ALL ? undefined : status,
    search,
    setSearch,
    hasSearch: !!search.trim(),
    hasStatus: status !== ALL,
    /** The value chosen for each `filterBy` filter; ALL when none. */
    filter: (name: string) => chosen[name] ?? ALL,
    setFilter,
    /** True while any `filterBy` filter is set. */
    hasFilter: active.length > 0,
    keep,
    /** Number of rows before this page, for row numbers that carry on across pages. */
    offset: pageIndex * pageSize,
  };
}
