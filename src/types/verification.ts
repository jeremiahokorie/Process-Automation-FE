export interface VerificationResponse {
  success: boolean;
  documentType: string;
  holderName: string;
  details: Record<string, string | number | boolean>;
  message?: string;
}
