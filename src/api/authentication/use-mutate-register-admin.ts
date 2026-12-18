import { useMutation } from "@tanstack/react-query";
import { RequestMethod } from "@/types/enum";
import AuthHTTP from "@/lib/http-client";
import { UserPayload } from "@/api/users/types";

interface IProps {
  requestPayload: UserPayload;
  requestMethod: RequestMethod;
  id?: number;
}

/** Creates an admin or staff account, or edits any user's profile. */
export default function useMutateRegisterByAmdin() {
  return useMutation({
    mutationFn: async ({ requestPayload, id, requestMethod }: IProps) => {
      if (requestMethod === RequestMethod.PUT) {
        return AuthHTTP.put(`/auth/users/${id}`, requestPayload);
      }
      return AuthHTTP.post(`/auth/register/admin`, requestPayload);
    },
    // The payload holds a password, so do not keep it in the cache.
    gcTime: 0,
  });
}
