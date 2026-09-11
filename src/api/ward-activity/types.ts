export enum WardActivityCategory {
  SECURITY = "SECURITY",
  INFRASTRUCTURE = "INFRASTRUCTURE",
  HEALTH = "HEALTH",
  WELFARE = "WELFARE",
  TOWN_HALL = "TOWN_HALL",
  COMPLAINT = "COMPLAINT",
  EDUCATION = "EDUCATION",
  OTHER = "OTHER",
}

export enum WardActivityStatus {
  COMPLETED = "COMPLETED",
  ONGOING = "ONGOING",
  NEEDS_ATTENTION = "NEEDS_ATTENTION",
}

export interface WardActivityReport {
  id: number;
  wardId: string;
  wardName: string;
  submittedByUserId: number;
  submittedByName: string;
  date: string;
  category: WardActivityCategory;
  title: string;
  description: string;
  status: WardActivityStatus;
  createdAt: string;
  updatedAt: string;
}

export interface WardActivitySummaryItem {
  wardId: string;
  wardName: string;
  reportCount: number;
  flaggedCount: number;
  [key: string]: any;
}

export interface GetReportsParams {
  wardId?: string;
  status?: WardActivityStatus | "";
  category?: WardActivityCategory | "";
  from?: string;
  to?: string;
}

export interface CreateReportPayload {
  date: string;
  category: WardActivityCategory;
  title: string;
  description: string;
  status: WardActivityStatus;
}

export interface UpdateReportPayload {
  status?: WardActivityStatus;
  date?: string;
  category?: WardActivityCategory;
  title?: string;
  description?: string;
}
