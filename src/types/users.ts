import { IApiResponseWithPagination } from ".";

export interface IUsers {
  _id: string;
  firstname: string;
  lastname: string;
  email: string;
  phone: string;
  address: string;
  userStatus: string; // TODO: change to enum
  userTenant: {
    _id: string;
    branchName: string;
    branchAddress: string;
    branchCity: string;
    branchEmail: string;
    tenantStatus: string; // TODO: change to enum
  };
  roles: [
    {
      _id: string;
      roleName: string;
      permissions: string[];
      createdBy: string;
      roleStatus: string; // TODO:
      createdAt: string;
      updatedAt: string;
      __v: number;
    },
  ];
  createdBy: {
    _id: string;
    firstname: string;
    lastname: string;
    email: string;
    userStatus: string; // TODO:
  };
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface IUsersResponse extends IApiResponseWithPagination<IUsers> {}
