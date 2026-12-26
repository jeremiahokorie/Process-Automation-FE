import { keepPreviousData, useQuery } from "@tanstack/react-query";
import QueryKeys from "@/api/query-keys";
import AuthHTTP from "@/lib/http-client";
import { VEHICLE_LICENCE_URL } from "./urls";
import { VehicleLicenceListParams, VehicleLicencePage } from "./types";

/** The API refuses a page larger than this. */
const MAX_SIZE = 100;

const fetchPage = async (params: VehicleLicenceListParams) => {
  const res = await AuthHTTP.get(VEHICLE_LICENCE_URL, {
    params: { sortBy: "id", sortDir: "desc", ...params },
  });
  return res.data.data as VehicleLicencePage;
};

/**
 * The caller's own licences, or everyone's for staff with INSP_R. A size over
 * 100 (every record, for searching) is fetched 100 at a time.
 */
export default function useGetVehicleLicences(
  params: Record<string, unknown> & VehicleLicenceListParams,
  enabled = true,
) {
  return useQuery<VehicleLicencePage>({
    queryKey: [QueryKeys.GET_VEHICLE_LICENCES, params],
    queryFn: async () => {
      const size = params.size ?? 10;
      if (size <= MAX_SIZE) return fetchPage(params);
      const first = await fetchPage({ ...params, page: 0, size: MAX_SIZE });
      const pages = Math.min(first.totalPages, Math.ceil(size / MAX_SIZE));
      const rest = await Promise.all(
        Array.from({ length: Math.max(pages - 1, 0) }, (_, index) =>
          fetchPage({ ...params, page: index + 1, size: MAX_SIZE }),
        ),
      );
      return {
        ...first,
        content: [first, ...rest].flatMap(({ content }) => content),
        number: 0,
        size,
        totalPages: 1,
      };
    },
    enabled,
    placeholderData: keepPreviousData,
  });
}
