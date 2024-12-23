import { IApiResponseWithPagination } from ".";

export interface IZones {
  _id: string;
  mcZoneName: string;
  mcZoneStatus: string;
  mcZoneLeader: {
    _id: string;
    fullname: string;
    whatsAppNo: string;
    email: string;
  };
  mcZoneTenant: {
    _id: string;
    branchName: string;
    branchAddress: string;
    branchCity: string;
    branchEmail: string;
    tenantStatus: string;
  };
  mcZoneCreatedBy: {
    _id: string;
    firstname: string;
    lastname: string;
    email: string;
    userStatus: string;
    fullname: string;
  };
  createdAt: string;
  updatedAt: string;
  activeAreas: number;
  disabledAreas: number;
  activeMCs: number;
  disabledMCs: number;
  activeMembers: number;
  disabledMembers: number;
}

export interface IZonesResponse extends IApiResponseWithPagination<IZones> {}
