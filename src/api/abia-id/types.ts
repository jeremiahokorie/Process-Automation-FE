export interface AbiaStateIdentificationApplyRequest {
  address: string;
  lgaId: string;
  wardId: string;
  dateOfBirth: string;
  nin: string;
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
