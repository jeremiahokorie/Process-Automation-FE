import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import { Inspection, OverridePayload } from "./types";

/** A global admin decides an application in one step, skipping review. */
export default function useOverrideInspection() {
  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: number;
      payload: OverridePayload;
    }) => {
      const res = await AuthHTTP.post(`/inspection/${id}/override`, payload);
      return res.data.data as Inspection;
    },
  });
}
