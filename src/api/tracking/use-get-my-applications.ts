import { useQuery } from "@tanstack/react-query";
import http from "@/lib/http-client";
import useRefetchOnFocus from "@/hooks/use-refetch-on-focus";
import { TrackingQueryParams } from "./types";

export const useGetMyApplications = (params: TrackingQueryParams) => {
  const query = useQuery({
    queryKey: ["tracking", "my-applications", params],
    queryFn: async () => {
      const response = await http.get("/api/tracking/my-applications", {
        params,
      });
      return response.data;
    },
  });
  // So that an approval appears without signing in again.
  useRefetchOnFocus(query.refetch);
  return query;
};
