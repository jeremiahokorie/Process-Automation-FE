import useClientFilter from "@/hooks/use-client-filter";

interface Page<T> {
  content?: T[];
  totalPages?: number;
  totalElements?: number;
}

/** A list hook that takes `page` and `size` (and any `params`) and an `enabled` flag. */
type ListHook<T> = (
  params: Record<string, unknown>,
  enabled?: boolean,
) => { data?: Page<T>; isLoading: boolean };

interface Options<T> {
  pageIndex: number;
  pageSize: number;
  keep: (row: T) => boolean;
  /** True while a filter the API cannot apply (such as search) is on. */
  isFiltering: boolean;
  /** Extra parameters for both requests, such as a status the API filters by. */
  params?: Record<string, unknown>;
}

/**
 * Rows for a table whose API pages but cannot search. With no filter on, the
 * server pages as usual; with one on, the first page gives the record count,
 * every record is loaded once, and filtering and paging happen here.
 */
export default function useFilteredList<T>(
  useList: ListHook<T>,
  { pageIndex, pageSize, keep, isFiltering, params }: Options<T>,
) {
  const { data, isLoading: isPageLoading } = useList({
    ...params,
    page: isFiltering ? 0 : pageIndex,
    size: pageSize,
  });
  const { data: all, isLoading: isAllLoading } = useList(
    { ...params, page: 0, size: data?.totalElements },
    isFiltering && !!data?.totalElements,
  );
  const table = useClientFilter<T>({
    page: data,
    all,
    isFiltering,
    keep,
    pageIndex,
    pageSize,
  });
  return {
    ...table,
    isLoading: isPageLoading || (isFiltering && isAllLoading),
  };
}
