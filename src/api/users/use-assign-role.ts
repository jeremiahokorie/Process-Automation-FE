import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import { User } from "./types";

interface IProps {
  userId: number;
  roleId: number;
}

/** Adds a role and keeps the existing ones. The user comes back unwrapped, not in `data`. */
export default function useAssignRole() {
  return useMutation({
    mutationFn: async ({ userId, roleId }: IProps) => {
      const res = await AuthHTTP.post<User>(
        `/auth/access/users/${userId}/roles/${roleId}`,
      );
      return res.data;
    },
  });
}
