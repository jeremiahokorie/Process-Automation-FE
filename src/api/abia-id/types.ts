export interface AbiaStateIdentificationApplyRequest {
  address: string;
  lgaId: string;
  wardId: string;
  dateOfBirth: string;
  nin: string;
  /** What the applicant is applying for, trimmed: 20 to 2000 characters. */
  description: string;
  declarationAccepted: boolean;
}

export interface AbiaStateIdentificationRecord {
  abiaIdNumber: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  stateOfOrigin: string;
  lga: string;
  ward: string;
  nin: string;
  dateOfBirth: string;
  status: string;
  dateApplied: string;
  [key: string]: any;
}

export interface AbiaStateIdentificationResponse {
  message?: string;
  data: AbiaStateIdentificationRecord | AbiaStateIdentificationRecord[];
  [key: string]: any;
}
