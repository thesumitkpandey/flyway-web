import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Traveller } from "@/components/search/TravelerPicker";
import type { Airport } from "@/types/airports/airport";
import type { SearchRequest } from "@/types/flights/search";

export type TripType = "round-trip" | "one-way";
export type CabinClass = "economy" | "premium" | "business" | "first";

export interface FlightSearchCriteria {
  tripType: TripType;
  origin: Airport;
  destination: Airport;
  depart: string;
  returnDate: string;
  travellers: Traveller[];
  cabin: CabinClass;
}

interface FlightSearchState {
  search: FlightSearchCriteria | null;
  /** Changes on every submit, so repeating the same search fetches fresh fares. */
  searchId: number;
  submitSearch: (search: FlightSearchCriteria) => void;
}

/**
 * Carries the search from the homepage to the listing page. Session storage keeps
 * it across a refresh without putting dates of birth in the URL.
 */
export const useFlightSearchStore = create<FlightSearchState>()(
  persist(
    (set) => ({
      search: null,
      searchId: 0,
      submitSearch: (search) => set({ search, searchId: Date.now() }),
    }),
    {
      name: "flyway-flight-search",
      storage: createJSONStorage(() => sessionStorage),
    },
  ),
);

export function toSearchRequest(search: FlightSearchCriteria): SearchRequest {
  const slices = [
    {
      origin: search.origin.iataCode,
      destination: search.destination.iataCode,
      departureDate: search.depart,
    },
  ];

  if (search.tripType === "round-trip") {
    slices.push({
      origin: search.destination.iataCode,
      destination: search.origin.iataCode,
      departureDate: search.returnDate,
    });
  }

  return {
    slices,
    passengers: search.travellers.map((traveller, index) => ({
      name: `Traveller ${index + 1}`,
      dob: traveller.dob,
    })),
  };
}
