/* eslint-disable @typescript-eslint/no-explicit-any */
import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";
import setAuthToken, { setAuthTokenHTTP } from "@/lib/set-auth-token";

type TState = {
  accessToken: string;
  refreshToken: string;
  isAuthenticated: boolean;
};

type TAction = {
  setUser: (payload: any) => void;
  reset: () => void;
};

// define the initial state
const initialState: TState = {
  accessToken: "",
  refreshToken: "",
  isAuthenticated: false,
};

const useAuthStore = create<TState & TAction>()(
  immer(
    devtools(
      persist(
        (set) => ({
          ...initialState,
          setUser: (payload) =>
            set((state) => {
              state.accessToken = payload.accessToken;
              state.refreshToken = payload.refreshToken;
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
