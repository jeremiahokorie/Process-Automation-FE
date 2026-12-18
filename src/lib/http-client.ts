/* eslint-disable no-underscore-dangle */
import axios from "axios";
import { jwtDecode } from "jwt-decode";
import { toast } from "sonner";
import config from "@/@config";
import { isTokenExpired } from "@/lib/auth-token";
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

const ME_URL = "/auth/me";
let accessRequest: { token: string; promise: Promise<void> } | undefined;

/** Gets the current roles and permissions; calls made at the same time share one request. */
export const refreshAccess = () => {
  const { token } = useAuthStore.getState();
  if (accessRequest?.token === token) return accessRequest.promise;
  const promise = AuthHTTP.get(ME_URL)
    .then(({ data }) => {
      const session = useAuthStore.getState();
      // Someone else may have signed in meanwhile.
      if (session.token !== token) return;
      const { roles, permissions } = data.data;
      session.setAccess({ roles: roles ?? [], permissions: permissions ?? [] });
    })
    .finally(() => {
      if (accessRequest?.promise === promise) accessRequest = undefined;
    });
  accessRequest = { token, promise };
  return promise;
};

/** An admin may have just changed what this user can do, so find out, and stay signed in. */
const handleNoAccess = async (error: any) => {
  const { method, responseType } = error.config;
  await refreshAccess().catch(() => undefined);
  const { data } = error.response;
  // "Access Denied" is all the API says when a permission is missing.
  if (/^access (is )?denied$/i.test(data?.message ?? "")) {
    data.message = "You do not have access";
  }
  // Other requests show their own error.
  if (method === "get" && responseType !== "blob") {
    toast.error("You do not have access", { id: "no-access" });
  }
};

/** The API refuses everything but a password change while the password is a default one. */
const isPasswordChangeRequired = async (error: any) => {
  let data = error.response?.data;
  if (data instanceof Blob) {
    // A file was asked for, so the error is a blob too.
    data = await data
      .text()
      .then(JSON.parse)
      .catch(() => undefined);
  }
  return data?.code === "PASSWORD_CHANGE_REQUIRED";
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

    if (status === 403 && (await isPasswordChangeRequired(error))) {
      // ProtectedRoute then shows the new-password screen.
      useAuthStore.getState().setMustChangePassword(true);
      return Promise.reject(error);
    }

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

    if (status === 403 && originalRequest.url !== ME_URL) {
      await handleNoAccess(error);
    }

    return Promise.reject(error);
  }
);

export default AuthHTTP;
