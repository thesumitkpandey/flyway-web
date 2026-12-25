export interface ConditionDetail {
  allowed?: boolean;
  penaltyAmount?: string;
  penaltyCurrency?: string;
}

export interface FlightDetails {
  offerId: string;
  airlineName: string;
  airlineLogo?: string | null;
  baseAmount: string;
  taxAmount: string;
  totalAmount: string;
  totalCurrency: string;
  expiresAt: string;
  passengerIdentityDocumentsRequired?: boolean;
  conditions?: {
    changeBeforeDeparture?: ConditionDetail;
    refundBeforeDeparture?: ConditionDetail;
  };
  paymentRequirements?: {
    requiresInstantPayment?: boolean;
    paymentRequiredBy?: string;
    priceGuaranteeExpiresAt?: string;
  };
  passengers: { id: string; type: string; age?: number }[];
  availableServices: {
    id: string;
    type: string;
    totalAmount: string;
    totalCurrency: string;
    maximumQuantity?: number;
  }[];
  slices: {
    id: string;
    origin: string;
    destination: string;
    departureTime: string;
    arrivalTime: string;
    duration: string;
    fareBrandName?: string;
    segments: {
      id: string;
      origin: string;
      destination: string;
      departingAt: string;
      arrivingAt: string;
      originTerminal?: string;
      destinationTerminal?: string;
      duration: string;
      flightNumber?: string;
      airlineName?: string;
    }[];
  }[];
}
