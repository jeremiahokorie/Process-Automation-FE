import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";

export default function useDeleteMda() {
  return useMutation({
    mutationFn: (id: number) => AuthHTTP.delete(`/auth/mda/${id}`),
  });
}
