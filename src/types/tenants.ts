import { IApiResponseWithPagination } from ".";
import { Status } from "./enum";

export interface ITenants {
  _id: string;
  branchName: string;
  branchAddress: string;
  branchCity: string;
  branchEmail: string;
  createdBy: string;
  tenantStatus: Status;
  createdAt: string;
}

export interface ITenantsResponse extends IApiResponseWithPagination<ITenants> {}
