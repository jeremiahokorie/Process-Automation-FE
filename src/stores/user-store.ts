/* eslint-disable @typescript-eslint/no-explicit-any */
import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";
import { Access } from "@/lib/access";
import { getTokenPermissions, getTokenRoles } from "@/lib/auth-token";
import setAuthToken, { setAuthTokenHTTP } from "@/lib/set-auth-token";

type TState = {
  token: string;
  /** Signed in with a default password: the API refuses everything until it is changed. */
  mustChangePassword: boolean;
  refreshToken: string;
  isAuthenticated: boolean;
  /** From the token at first, then from `GET /auth/me`. */
  roles: string[];
  permissions: string[];
  wardId: string;
  wardName: string;
  localGovernmentId: string;
  localGovernmentName: string;
};

type TAction = {
  setUser: (payload: any) => void;
  setAccess: (access: Access) => void;
  setMustChangePassword: (mustChangePassword: boolean) => void;
  reset: () => void;
};

// define the initial state
const initialState: TState = {
  token: "",
  mustChangePassword: false,
  refreshToken: "",
  isAuthenticated: false,
  roles: [],
  permissions: [],
  wardId: "",
  wardName: "",
  localGovernmentId: "",
  localGovernmentName: "",
};

const useAuthStore = create<TState & TAction>()(
  immer(
    devtools(
      persist(
        (set) => ({
          ...initialState,
          setUser: (payload) =>
            set((state) => {
              state.token = payload.token;
              state.mustChangePassword = !!payload.mustChangePassword;
              state.refreshToken = payload.refreshToken;
              state.roles = getTokenRoles(payload.token);
              state.permissions = getTokenPermissions(payload.token);
              state.wardId = payload.wardId || "";
              state.wardName = payload.wardName || "";
              state.localGovernmentId = payload.localGovernmentId || "";
              state.localGovernmentName = payload.localGovernmentName || "";
              state.isAuthenticated = true;
            }),
          setAccess: ({ roles, permissions }) =>
            set((state) => {
              state.roles = roles;
              state.permissions = permissions;
            }),
          setMustChangePassword: (mustChangePassword) =>
            set((state) => {
              state.mustChangePassword = mustChangePassword;
            }),
          reset: () => {
            set(initialState);
            setAuthToken(false);
            setAuthTokenHTTP(false);
          },
        }),
        {
          name: "storage-name",
        }
      ),
      {
        enabled: process.env.NODE_ENV === "development",
        name: "user-auth-store",
      }
    )
  )
);

export default useAuthStore;
