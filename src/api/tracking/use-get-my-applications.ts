import { useQuery } from "@tanstack/react-query";
import http from "@/lib/http-client";
import { ApplicationTracking, TrackingQueryParams } from "./types";

export const useGetMyApplications = (params: TrackingQueryParams) => {
  return useQuery({
    queryKey: ["tracking", "my-applications", params],
    queryFn: async () => {
      const response = await http.get("/api/tracking/my-applications", {
        params,
      });
      return response.data;
    },
  });
};