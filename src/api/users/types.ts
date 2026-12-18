export interface User {
  id: number;
  firstName: string | null;
  lastName: string | null;
  email: string;
  phoneNumber: string | null;
  address: string | null;
  street: string | null;
  city: string | null;
  state: string | null;
  zip: string | null;
  nin: string | null;
  /** For display, e.g. "Administrator, Staff". */
  roleName: string | null;
  /** Role values, e.g. ["ADMIN", "STAFF"]. */
  roles: string[] | null;
  /** Only from `GET /auth/me`, registering, and adding or removing a role. */
  permissions?: string[] | null;
}

export interface UsersPage {
  content: User[];
  totalPages: number;
  totalElements: number;
}

/** A blank profile field is saved as blank, so send every value when editing. */
export interface UserPayload {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  address?: string;
  street?: string;
  city?: string;
  zip?: string;
  nin?: string;
  /** Both or neither. Leaving them out keeps the user's current ward. */
  localGovernmentId?: string;
  wardId?: string;
  /** Creating only. */
  password?: string;
  /** Creating only. */
  roleId?: number;
}
