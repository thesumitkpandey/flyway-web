export interface CancellationResponse {
  cancellationId: string;
  orderId: string;
  refundAmount: string;
  refundCurrency: string;
  refundTo: string;
  expiresAt?: string;
  confirmedAt?: string;
}
