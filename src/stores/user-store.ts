/* eslint-disable @typescript-eslint/no-explicit-any */
import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";
import setAuthToken, { setAuthTokenHTTP } from "@/lib/set-auth-token";

type TState = {
  token: string;
  refreshToken: string;
  isAuthenticated: boolean;
  role: string;
  wardId: string;
  wardName: string;
  localGovernmentId: string;
  localGovernmentName: string;
};

type TAction = {
  setUser: (payload: any) => void;
  reset: () => void;
};

// define the initial state
const initialState: TState = {
  token: "",
  refreshToken: "",
  isAuthenticated: false,
  role: "",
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
              state.refreshToken = payload.refreshToken;
              state.role = payload.role || "";
              state.wardId = payload.wardId || "";
              state.wardName = payload.wardName || "";
              state.localGovernmentId = payload.localGovernmentId || "";
              state.localGovernmentName = payload.localGovernmentName || "";
              state.isAuthenticated = true;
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
