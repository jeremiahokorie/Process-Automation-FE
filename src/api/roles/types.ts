export interface Role {
  id: number;
  name: string;
  value: string;
  description: string | null;
  permissionIds: number[] | null;
}

export interface Permission {
  id: number;
  name: string;
  value: string;
  description: string | null;
}

/** Roles the API refers to by value. */
export const BUILT_IN_ROLES = [
  "GLOBALADMIN",
  "SUPERADMIN",
  "SUPER_USER",
  "ADMIN",
  "STAFF",
  "USER",
];
