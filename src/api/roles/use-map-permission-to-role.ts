import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";

interface IProps {
  roleId: number | string;
  permissionId: number | string;
}

export default function useMapPermissionToRole() {
  return useMutation({
    mutationFn: async ({ roleId, permissionId }: IProps) => {
      try {
        const res = await AuthHTTP.post(
          `/auth/access/roles/${roleId}/permissions/${permissionId}`,
        );
        return res;
      } catch (error) {
        return Promise.reject(error);
      }
    },
  });
}
