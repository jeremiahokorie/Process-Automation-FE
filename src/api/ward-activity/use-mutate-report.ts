import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import { CreateReportPayload, UpdateReportPayload } from "./types";

interface CreateReportInput {
  payload: CreateReportPayload;
}

interface UpdateReportInput {
  id: number;
  payload: UpdateReportPayload;
}

export default function useMutateWardActivityReport() {
  const createReport = useMutation({
    mutationFn: async ({ payload }: CreateReportInput) => {
      try {
        return await AuthHTTP.post("/reports", payload);
      } catch (error) {
        return Promise.reject(error);
      }
    },
  });

  const updateReport = useMutation({
    mutationFn: async ({ id, payload }: UpdateReportInput) => {
      try {
        return await AuthHTTP.put(`/reports/${id}`, payload);
      } catch (error) {
        return Promise.reject(error);
      }
    },
  });

  return { createReport, updateReport };
}
