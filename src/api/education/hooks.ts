import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import {
  SchoolInputs,
  LessonCentreInputs,
} from "@/validations/government-services";

export const useRegisterSchool = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: SchoolInputs) => {
      const response = await AuthHTTP.post(
        "/api/education/register-school",
        data,
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["education-schools"] });
    },
  });
};

export const useRegisterLessonCentre = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: LessonCentreInputs) => {
      const response = await AuthHTTP.post(
        "/api/education/register-lesson-centre",
        data,
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["education-lesson-centres"] });
    },
  });
};

export interface ListParams {
  page?: number;
  size?: number;
  /** Omit for every status. */
  status?: string;
}

export const useGetEducationSchools = (params: ListParams, enabled = true) => {
  return useQuery({
    enabled,
    queryKey: ["education-schools", params],
    queryFn: async () => {
      const response = await AuthHTTP.get("/api/education/schools", { params });
      return response.data;
    },
  });
};

/** Returns the page directly, not wrapped in `data`. Applicants get only their own. */
export const useGetLessonCentres = (params: ListParams, enabled = true) => {
  return useQuery({
    enabled,
    queryKey: ["education-lesson-centres", params],
    queryFn: async () => {
      const response = await AuthHTTP.get("/api/education/lesson-centres", {
        params,
      });
      return response.data;
    },
  });
};

export const useGetEducationSummary = () => {
  return useQuery({
    queryKey: ["education-summary"],
    queryFn: async () => {
      const response = await AuthHTTP.get("/api/education/summary");
      return response.data;
    },
  });
};
