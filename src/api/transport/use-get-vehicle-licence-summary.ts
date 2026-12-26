import { useQuery } from "@tanstack/react-query";
import QueryKeys from "@/api/query-keys";
import AuthHTTP from "@/lib/http-client";
import { VEHICLE_LICENCE_URL } from "./urls";
import { VehicleLicenceSummary } from "./types";

/** Counts of the caller's own licences, or everyone's for staff. */
export default function useGetVehicleLicenceSummary(enabled = true) {
  return useQuery<VehicleLicenceSummary>({
    queryKey: [QueryKeys.GET_VEHICLE_LICENCE_SUMMARY],
    queryFn: async () => {
      const res = await AuthHTTP.get(`${VEHICLE_LICENCE_URL}/summary`);
      return res.data.data;
    },
    enabled,
  });
}
