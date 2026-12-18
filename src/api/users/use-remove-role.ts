import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";
import { User } from "./types";

interface IProps {
  userId: number;
  roleId: number;
}

/** Someone whose last role is removed becomes a USER. */
export default function useRemoveRole() {
  return useMutation({
    mutationFn: async ({ userId, roleId }: IProps): Promise<User> => {
      const res = await AuthHTTP.delete(
        `/auth/access/users/${userId}/roles/${roleId}`,
      );
      return res.data.data;
    },
  });
}
