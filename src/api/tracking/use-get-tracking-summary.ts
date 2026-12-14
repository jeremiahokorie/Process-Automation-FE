import { useQuery } from "@tanstack/react-query";
import http from "@/lib/http-client";
import { TrackingSummary } from "./types";

export const useGetTrackingSummary = () => {
  return useQuery({
    queryKey: ["tracking", "summary"],
    queryFn: async () => {
      const response = await http.get<TrackingSummary>("/api/tracking/summary");
      return response.data;
    },
  });
};

