export interface VerificationResponse {
  verified: boolean;
  documentType: string; // e.g., "ABSIN", "BUSINESS"
  holderName: string;
  details: Record<string, any>; // Key-value map of metadata
  message?: string;
}

export interface VerificationApiResponse {
  message?: string;
  data: VerificationResponse;
  [key: string]: any;
}
