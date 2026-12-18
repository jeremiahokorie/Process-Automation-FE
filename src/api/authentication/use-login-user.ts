import { useMutation, useQueryClient } from "@tanstack/react-query";
import { jwtDecode } from "jwt-decode";
// import { IDecodedToken } from "@/types/decoded-token";
import { toast } from "sonner";
import { HTTP } from "@/lib/http-client";
import { setAuthTokenHTTP } from "@/lib/set-auth-token";
import { getErrorMessage } from "@/lib/api-error";
import useAuthStore from "@/stores/user-store";

type RequestPayload = {
  email: string;
  password: string;
};

const useLoginUser = () => {
  const queryClient = useQueryClient();
  const addUserToStore = useAuthStore((state) => state.setUser);
  return useMutation({
    // The payload holds a password, so do not keep it in the cache.
    gcTime: 0,
    mutationFn: async (requestPayload: RequestPayload) => {
      try {
        const res = await HTTP.post("/auth/login", requestPayload);
        return res;
      } catch (error) {
        return Promise.reject(error);
      }
    },
    onSuccess: (res) => {
      const { token, ...rest } = res.data.data;
      setAuthTokenHTTP(token);
      const decodedToken = jwtDecode(token) as any;

      localStorage.setItem("firstName", decodedToken.firstName ?? "");
      localStorage.setItem("lastName", decodedToken.lastName ?? "");
      localStorage.setItem("email", decodedToken.email ?? "");
      localStorage.setItem("phone", decodedToken.phone ?? "");
      localStorage.setItem("wardId", decodedToken.wardId ?? "");
      localStorage.setItem("wardName", decodedToken.wardName ?? "");
      localStorage.setItem("localGovernmentId", decodedToken.localGovernmentId ?? "");
      localStorage.setItem("localGovernmentName", decodedToken.localGovernmentName ?? "");

      addUserToStore({
        token,
        ...rest,
        ...decodedToken,
      } as any);

      queryClient.invalidateQueries();
    },
    onError: (err: any) => {
      const { status, data } = err?.response ?? {};
      // The API answers 500 "Authentication failed" for wrong details.
      const isWrongDetails =
        status === 401 ||
        (status === 500 && data?.message === "Authentication failed");
      toast.error("Login failed", {
        description: isWrongDetails
          ? "Wrong email or password"
          : getErrorMessage(err),
      });
    },
  });
};

export default useLoginUser;
