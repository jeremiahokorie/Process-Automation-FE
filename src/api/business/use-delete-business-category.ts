import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";

/** Refused with 409 while any business uses the category. */
export default function useDeleteBusinessCategory() {
  return useMutation({
    mutationFn: (id: number) => AuthHTTP.delete(`/business/categories/${id}`),
  });
}
