import { useQuery } from "@tanstack/react-query";
import QueryKeys from "@/api/query-keys";
import AuthHTTP from "@/lib/http-client";
import { ApplicationReview } from "./types";

export const reviewDocumentUrl = (inspectionId: number, documentId: string) =>
  `/inspection/${inspectionId}/documents/${encodeURIComponent(documentId)}`;

/**
 * Everything submitted with an application, for officers. Older API builds
 * have no such endpoint and answer 404: the page then shows what the review
 * list has.
 */
export default function useGetApplicationReview(id?: number) {
  return useQuery<ApplicationReview>({
    queryKey: [QueryKeys.GET_APPLICATION_REVIEW, id],
    queryFn: async () => {
      const res = await AuthHTTP.get(`/inspection/${id}/review`);
      return res.data.data;
    },
    enabled: !!id,
    retry: false,
  });
}
