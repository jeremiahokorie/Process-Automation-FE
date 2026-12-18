export enum Status {
  ALL = "",
  ACTIVE = "ACTIVE",
  DISABLED = "DISABLED",
}

export enum RequestMethod {
  POST = "POST",
  PUT = "PUT",
  PATCH = "PATCH",
  GET = "GET",
}

export enum DisplayView {
  Member_Table = "member-table",
  Member_Card = "member-card",
}

export enum MemberAction {
  addMember = "addmember",
  removeMember = "removemember",
}

export enum EntityType {
  MDA = "MDA",
  USERS = "USERS",
  USER_ROLE = "USER_ROLE",
  LGA_WARD = "LGA_WARD",
  HEALTH_APPLICATION = "HEALTH_APPLICATION",
  EDUCATION_APPLICATION = "EDUCATION_APPLICATION",
  BUSINESS_CATEGORY = "BUSINESS_CATEGORY",
  PERMIT_ACTION = "PERMIT_ACTION",
}
