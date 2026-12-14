export interface RevenueHeadResponse {
  id: number;
  name: string;
  revenueHeadCode: string;
  amount: number;
}

export interface CreateRevenueHeadRequest {
  name: string;
  revenueHeadCode: string;
  amount: number;
}

export interface MapMdaRequest {
  mdaId: number;
  revenueHeadId: number;
}

export interface MapMdaResponse {
  message: string;
}
