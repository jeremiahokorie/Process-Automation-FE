/* eslint-disable @typescript-eslint/no-explicit-any */
import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";
import setAuthToken, { setAuthTokenHTTP } from "@/lib/set-auth-token";

type TState = {
  id: string;
  expiresIn: number;
  accessToken: string;
  refreshToken: string;
  firstname: string;
  lastname: string;
  email: string;
  tenantId?: string;
  phone: string;
  roles: string[];
  authorities: string[];
  isAuthenticated: boolean;
  isSuperAdmin: boolean;
  userStatus: string;
  address: string;
  userTenant:
    | {
        _id: string;
        branchName: string;
        branchAddress: string;
        branchCity: string;
        branchEmail: string;
        createdBy: string;
        tenantStatus: string;
        createdAt: string;
        updatedAt: string;
        __v: number;
      }
    | Record<string, never>;
};

type TAction = {
  setUser: (payload: any) => void;
  reset: () => void;
};

// define the initial state
const initialState: TState = {
  id: "",
  expiresIn: 0,
  accessToken: "",
  refreshToken: "",
  firstname: "",
  lastname: "",
  email: "",
  phone: "",
  tenantId: "",
  roles: [],
  authorities: [],
  isAuthenticated: false,
  isSuperAdmin: false,
  userStatus: "",
  address: "",
  userTenant: {},
};

const useAuthStore = create<TState & TAction>()(
  immer(
    devtools(
      persist(
        (set) => ({
          ...initialState,
          setUser: (payload) =>
            set((state) => {
              state.expiresIn = payload.exp;
              state.accessToken = payload.token;
              state.refreshToken = payload.refreshToken;
              state.email = payload.email;
              state.firstname = payload.firstname;
              state.lastname = payload.lastname;
              state.roles = payload.roles;
              state.authorities = payload.roles[0].permissions;
              state.tenantId = payload?.userTenant?._id;
              state.isAuthenticated = true;
              state.isSuperAdmin = !payload?.userTenant;
              state.id = payload.id;
              state.phone = payload.phone;
              state.address = payload.address;
              state.userStatus = payload.userStatus;
              state.address = payload.address;
              state.userTenant = payload.userTenant;
            }),
          reset: () => {
            set(initialState);
            setAuthToken(false);
            setAuthTokenHTTP(false);
          },
        }),
        {
          name: "storage-name",
          // getStorage: ()=> sessionStorage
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
