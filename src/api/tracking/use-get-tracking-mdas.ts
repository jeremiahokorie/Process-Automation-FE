import { useQuery } from "@tanstack/react-query";
import http from "@/lib/http-client";
import { TrackingMDAFilter } from "./types";

export const useGetTrackingMDAs = () => {
  return useQuery({
    queryKey: ["tracking", "filters", "mdas"],
    queryFn: async () => {
      const response = await http.get<TrackingMDAFilter[]>("/api/tracking/filters/mdas");
      return response.data;
    },
  });
};
