import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";

export default function useDeleteUser() {
  return useMutation({
    mutationFn: (id: number) => AuthHTTP.delete(`/auth/admin/${id}/user`),
  });
}
