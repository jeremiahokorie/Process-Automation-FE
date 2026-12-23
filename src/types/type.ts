/* eslint-disable @typescript-eslint/no-explicit-any */
import { JSX } from "react";
import { EntityType } from "./enum";

export type SideNavItem = {
    title: string;
    path: string;
    icon?: JSX.Element;
    submenu?: boolean;
    subMenuItems?: SideNavItem[];
    /** A count shown beside the title, such as decisions waiting. */
    badge?: number;
  };
  
  export type SideNavItemGroup = {
    title?: string;
    menuList: SideNavItem[]
  }


export interface State {
  isModalOpen: boolean;
  formData: Record<string, any>;
  isEdit: boolean;
  entity: EntityType | string;
  modalIsOpen: boolean;
}

export type Action =
  | { type: "OPEN_MODAL"; payload: EntityType }
  | { type: "CLOSE_MODAL" }
  | { type: "SET_EDIT_MODE"; payload: Record<string, any> };