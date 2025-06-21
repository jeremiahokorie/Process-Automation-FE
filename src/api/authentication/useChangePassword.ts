import { useMutation } from "@tanstack/react-query";
import AuthHTTP from "@/lib/http-client";

type RequestPayload = {
  currentPassword: string;
  newPassword: string;
};

const useChangePassword = () => {
  const mutation = useMutation({
    mutationFn: async (requestPayload: RequestPayload) => {
      try {
        const res = await AuthHTTP.post("/auth/users/change-password", requestPayload);
        return res;
      } catch (error) {
        return Promise.reject(error);
      }
    },
  });

  return mutation;
};

export default useChangePassword;
