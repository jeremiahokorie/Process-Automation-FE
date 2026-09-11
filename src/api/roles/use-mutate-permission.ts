import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";

interface PermissionRequestPayload {
  name: string;
  value: string;
  description: string;
}

const url = "/auth/access/permissions";

export default function useMutatePermission() {
  return useMutation({
    mutationFn: async (requestPayload: PermissionRequestPayload) => {
      try {
        const res = await AuthHTTP.post(url, requestPayload);
        return res;
      } catch (error) {
        return Promise.reject(error);
      }
    },
  });
}
