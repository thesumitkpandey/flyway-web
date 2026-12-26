export interface SearchSlice {
  origin: string;
  destination: string;
  departureDate: string;
}

export interface SearchPassenger {
  name: string;
  dob: string;
}

export interface SearchRequest {
  slices: SearchSlice[];
  passengers: SearchPassenger[];
}

export interface Layover {
  airportCode: string;
  airportName: string;
  cityName: string;
  arrivalTime: string;
  departureTime: string;
}

export interface FlightSlice {
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  stops: number;
  flightNumber: string;
  layovers: Layover[];
}

export interface FlightOffer {
  offerId: string;
  airlineName: string;
  airlineLogo?: string | null;
  totalAmount: string;
  totalCurrency: string;
  expiresAt: string;
  slices: FlightSlice[];
}
