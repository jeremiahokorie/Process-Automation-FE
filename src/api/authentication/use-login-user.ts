import { useMutation, useQueryClient } from "@tanstack/react-query";
import { jwtDecode } from "jwt-decode";
// import { IDecodedToken } from "@/types/decoded-token";
import { toast } from "sonner";
import { HTTP } from "@/lib/http-client";
import { setAuthTokenHTTP } from "@/lib/set-auth-token";
import useAuthStore from "@/stores/user-store";

type RequestPayload = {
  email: string;
  password: string;
};

export interface ILogin {
  access_token: string;
  token_type: string;
  refresh_token: string;
  expires_in: number;
  name: string;
  jti: string;
}

const useLoginUser = () => {
  const queryClient = useQueryClient();
  const addUserToStore = useAuthStore((state) => state.setUser);
  return useMutation({
    mutationFn: async (requestPayload: RequestPayload) => {
      try {
        const res = await HTTP.post("/auth/login", requestPayload);
        console.log("auth login", res);

        return res;
      } catch (error) {
        return Promise.reject(error);
      }
    },
    onSuccess: (res) => {
      console.log("on success", res);

      const { accessToken, refreshToken, ...rest } = res.data.token;
      setAuthTokenHTTP(accessToken);
      const decodedToken = jwtDecode(accessToken);
      addUserToStore({
        accessToken,
        refreshToken,
        ...rest,
        ...decodedToken,
      } as any);
      queryClient.invalidateQueries();
    },
    onError: (err: any) => {
      console.log({ err });
      toast.error("Login failed", {
        description: err?.response?.data?.title,
      });
    },
  });
};

export default useLoginUser;
