import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import { Role } from "./types";

interface IProps {
  role: Role;
  permissionId: number;
  /** Add the permission to the role, or take it away. */
  action: "add" | "remove";
}

/**
 * Adds or removes one permission on a role. Adding has its own endpoint; the
 * API has none for removing, so that saves the role with the rest of its
 * permissions (the update replaces the role's permissions).
 */
export default function useRolePermission() {
  return useMutation({
    mutationFn: async ({ role, permissionId, action }: IProps) => {
      if (action === "add") {
        const res = await AuthHTTP.post(
          `/auth/access/roles/${role.id}/permissions/${permissionId}`,
        );
        return res.data;
      }
      const res = await AuthHTTP.put(`/auth/access/${role.id}`, {
        name: role.name,
        value: role.value,
        description: role.description ?? "",
        permissionIds: (role.permissionIds ?? []).filter(
          (id) => id !== permissionId,
        ),
      });
      return res.data;
    },
  });
}
