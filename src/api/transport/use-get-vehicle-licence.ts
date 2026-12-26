import { useQuery } from "@tanstack/react-query";
import QueryKeys from "@/api/query-keys";
import AuthHTTP from "@/lib/http-client";
import { VEHICLE_LICENCE_URL } from "./urls";
import { VehicleLicence } from "./types";

/** One licence with its documents. 403 and 404 are final, so not retried. */
export default function useGetVehicleLicence(id?: number) {
  return useQuery<VehicleLicence>({
    queryKey: [QueryKeys.GET_VEHICLE_LICENCE, id],
    queryFn: async () => {
      const res = await AuthHTTP.get(`${VEHICLE_LICENCE_URL}/${id}`);
      return res.data.data;
    },
    enabled: !!id,
    retry: false,
  });
}
