import { EntityType } from "./enum";

export interface IApiResponseWithPagination<T> {
  status: boolean;
  statusCode: number;
  message: string;
  data: T[];
  page: number;
  size: number;
  totalPages: number;
  totalRecordCount: number;
  filteredRecordCount: number;
}

export interface State {
  isModalOpen: boolean;
  formData: Record<string, any>;
  isEdit: boolean;
  isViewMore: boolean;
  entity: EntityType | string;
}

export interface Region {
  id: string;
  name: string;
  description: string;
  location: string;
}

export interface Tenant {
  id: string;
  branchName: string;
  branchEmail: string;
  address: string;
}

export type Action =
  | { type: "OPEN_MODAL"; payload: EntityType }
  | { type: "CLOSE_MODAL" }
  | { type: "SET_EDIT_MODE"; payload: Record<string, any> }
  | { type: "SET_VIEW_MORE_MODE"; payload: Record<string, any> };

export interface IEventFileUpload {
  file: any;
  setFile: React.Dispatch<React.SetStateAction<any>>;
  resetFile: () => void;
}
