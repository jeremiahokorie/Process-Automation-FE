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

const useLoginUser = () => {
  const queryClient = useQueryClient();
  const addUserToStore = useAuthStore((state) => state.setUser);
  return useMutation({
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

      const rawRoles = decodedToken?.roles ?? decodedToken?.authorities ?? [];
      const normalizedRoles = Array.isArray(rawRoles)
        ? rawRoles.map((r: any) => (typeof r === "string" ? r : r?.authority)).filter(Boolean)
        : typeof rawRoles === "string"
          ? [rawRoles]
          : [];

      const primaryRole = normalizedRoles[0] ?? "";

      localStorage.setItem("firstName", decodedToken.firstName ?? "");
      localStorage.setItem("lastName", decodedToken.lastName ?? "");
      localStorage.setItem("email", decodedToken.email ?? "");
      localStorage.setItem("phone", decodedToken.phone ?? "");
      localStorage.setItem("wardId", decodedToken.wardId ?? "");
      localStorage.setItem("wardName", decodedToken.wardName ?? "");
      localStorage.setItem("localGovernmentId", decodedToken.localGovernmentId ?? "");
      localStorage.setItem("localGovernmentName", decodedToken.localGovernmentName ?? "");
      localStorage.setItem("authorities", JSON.stringify(normalizedRoles));
      localStorage.setItem("role", primaryRole);

      addUserToStore({
        token,
        role: primaryRole,
        roles: normalizedRoles,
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
