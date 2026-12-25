export interface BookingRequest {
  type?: string;
  selectedOffers: string[];
  passengers: {
    id: string;
    title: string;
    gender: string;
    givenName: string;
    familyName: string;
    bornOn: string;
    email: string;
    phoneNumber: string;
  }[];
  payments: {
    type: string;
    amount: string;
    currency: string;
  }[];
  services?: {
    id: string;
    quantity: number;
  }[];
}

export interface BookingResponse {
  orderId: string;
  bookingReference: string;
  airlineName: string;
  airlineLogo?: string | null;
  totalAmount: string;
  totalCurrency: string;
  createdAt: string;
  passengers: {
    id: string;
    givenName: string;
    familyName: string;
    email: string;
  }[];
  slices: {
    origin: string;
    destination: string;
    departureTime: string;
    arrivalTime: string;
    duration: string;
  }[];
}
