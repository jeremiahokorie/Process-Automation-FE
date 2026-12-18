import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import {
  HealthFacilityInputs,
  ResearchInputs,
} from "@/validations/government-services";

export const useRegisterFacility = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: HealthFacilityInputs) => {
      const response = await AuthHTTP.post(
        "/api/health/register-facility",
        data,
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["health-facilities"] });
    },
  });
};

export const useRegisterResearch = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: ResearchInputs) => {
      const response = await AuthHTTP.post(
        "/api/health/register-research",
        data,
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["health-research"] });
    },
  });
};

export interface ListParams {
  page?: number;
  size?: number;
  /** Omit for every status. */
  status?: string;
}

export const useGetHealthFacilities = (params: ListParams, enabled = true) => {
  return useQuery({
    enabled,
    queryKey: ["health-facilities", params],
    queryFn: async () => {
      const response = await AuthHTTP.get("/api/health/facilities", { params });
      return response.data;
    },
  });
};

/** Returns the page directly, not wrapped in `data`. Applicants get only their own. */
export const useGetResearchApplications = (
  params: ListParams,
  enabled = true,
) => {
  return useQuery({
    enabled,
    queryKey: ["health-research", params],
    queryFn: async () => {
      const response = await AuthHTTP.get("/api/health/research", { params });
      return response.data;
    },
  });
};

export const useGetHealthSummary = () => {
  return useQuery({
    queryKey: ["health-summary"],
    queryFn: async () => {
      const response = await AuthHTTP.get("/api/health/summary");
      return response.data;
    },
  });
};
