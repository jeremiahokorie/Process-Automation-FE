export interface BusinessCategory {
  id: number;
  name: string;
  description: string | null;
  active: boolean;
  businessCount: number;
}

export interface BusinessCategoryPayload {
  name?: string;
  description?: string;
  active?: boolean;
}

/** Where a business operates and its category; all null for businesses registered before these were asked for. */
export interface BusinessLocation {
  localGovernmentId: string | null;
  localGovernmentName: string | null;
  wardId: string | null;
  wardName: string | null;
  businessTypeId: number | null;
  businessTypeName: string | null;
}
