import { create } from "zustand";

interface SidebarToggle {
  toggleCollapse: boolean;
  invokeToggleCollapse: () => void;
  setInitialCollapse: (value: boolean) => void;
}

export const useSideBarToggle = create<SidebarToggle>((set, get) => ({
  toggleCollapse: false,
  invokeToggleCollapse: () => set({ toggleCollapse: !get().toggleCollapse }),
  setInitialCollapse: (value) => set({ toggleCollapse: value }),
}));
