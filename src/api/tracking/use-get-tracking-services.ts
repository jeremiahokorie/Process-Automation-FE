import { useQuery } from "@tanstack/react-query";
import http from "@/lib/http-client";
import { TrackingServiceFilter } from "./types";

export const useGetTrackingServices = (mdaId: string | undefined) => {
  return useQuery({
    queryKey: ["tracking", "filters", "services", mdaId],
    queryFn: async () => {
      if (!mdaId) return [];
      const response = await http.get<TrackingServiceFilter[]>(`/api/tracking/filters/services/${mdaId}`);
      return response.data;
    },
    enabled: !!mdaId,
  });
};
