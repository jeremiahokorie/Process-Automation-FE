/* eslint-disable no-underscore-dangle */
import axios from "axios";
import { jwtDecode } from "jwt-decode";
import { toast } from "sonner";
import config from "@/@config";
import { getTokenRoles, isTokenExpired } from "@/lib/auth-token";
import useAuthStore from "@/stores/user-store";

// const token = localStorage.getItem("shw_id");

// PUBLIC HTTP client
export const HTTP = axios.create({
  baseURL: config.baseUrl,
  timeout: config.httpTimeout,
});

// Authenticated HTTP client : for request that require accessToken
const AuthHTTP = axios.create({
  baseURL: config.baseUrl,
  timeout: config.httpTimeout,
});

// Function to refresh the access token
export const refreshAccessToken = async () => {
  const addUserToStore = useAuthStore.getState().setUser;
  const logout = useAuthStore.getState().reset;
  try {
    const session = useAuthStore.getState();
    const { token, refreshToken } = session;
    if (!refreshToken) throw new Error("No refresh token");
    const res = await HTTP.post("/api/authentication/refresh", {
      refreshToken: refreshToken,
      accessToken: token,
    });
    const {
      accessToken: newToken,
      refreshToken: newRefresh,
      ...rest
    } = res.data.token;
    const decodedToken = jwtDecode(newToken);
    addUserToStore({
      ...session,
      ...rest,
      ...decodedToken,
      role: getTokenRoles(newToken)[0] ?? session.role,
      token: newToken,
      refreshToken: newRefresh ?? refreshToken,
    } as any);
    return newToken;
  } catch (err: any) {
    logout();
    toast.error(
      err?.response?.data?.title ||
        "Your session has expired. Please log in again.",
      { id: "session-expired" },
    );
    return Promise.reject(err);
  }
};

AuthHTTP.interceptors.request.use(
  async (setting: any) => {
    const token = useAuthStore.getState().token;
    if (token !== null && token !== undefined && token) {
      setting.headers.Authorization = `Bearer ${token}`;
      return setting;
    }
    return setting;
  },
  (err: any) => {
    return Promise.reject(err);
  }
);

AuthHTTP.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const logout = useAuthStore.getState().reset;
    const originalRequest = error.config;
    const status = error.response?.status;
    // The API answers 403, not 401, when the token has expired.
    const isSessionExpired =
      status === 401 ||
      (status === 403 && isTokenExpired(useAuthStore.getState().token));

    if (isSessionExpired && !originalRequest._retry) {
      try {
        originalRequest._retry = true;
        const token = await refreshAccessToken();
        // Retry the original request with the new access token
        originalRequest.headers.Authorization = `Bearer ${token}`;
        return await HTTP(originalRequest);
        // return await AuthHTTP(originalRequest);
      } catch (refreshError) {
        logout();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default AuthHTTP;
