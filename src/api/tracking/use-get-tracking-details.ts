import { useQuery } from "@tanstack/react-query";
import http from "@/lib/http-client";
import useRefetchOnFocus from "@/hooks/use-refetch-on-focus";
import { ApplicationTracking } from "./types";

export const useGetTrackingDetails = (
  trackingReference: string | undefined,
) => {
  const query = useQuery({
    queryKey: ["tracking", "details", trackingReference],
    queryFn: async () => {
      if (!trackingReference) throw new Error("Tracking reference is required");
      const response = await http.get<ApplicationTracking>(
        `/api/tracking/${trackingReference}`,
      );
      return response.data;
    },
    enabled: !!trackingReference,
  });
  useRefetchOnFocus(query.refetch, !!trackingReference);
  return query;
};
