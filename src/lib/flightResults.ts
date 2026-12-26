import { durationMinutes } from "@/lib/date";
import type { FlightOffer } from "@/types/flights/search";

export type SortKey =
  | "cheapest"
  | "fastest"
  | "best"
  | "departure-earliest"
  | "departure-latest"
  | "arrival-earliest"
  | "arrival-latest";
export type TimeOfDay = "early" | "morning" | "afternoon" | "evening";
export type JourneyTime = "under-12" | "12-18" | "18-24" | "over-24";

/** One set of flights. The API returns a separate offer for every fare on it. */
export interface Itinerary {
  /** Lowest-priced offer for these flights. */
  offer: FlightOffer;
  price: number;
  /** Every fare on these flights, cheapest first. */
  fares: FlightOffer[];
  /** Total travel time across every leg. */
  minutes: number;
  /** Travel time of the longest leg. */
  longestLeg: number;
  /** Most stops on any one leg. */
  stops: number;
}

export interface FlightFilters {
  stops: number[];
  airlines: string[];
  outboundTimes: TimeOfDay[];
  returnTimes: TimeOfDay[];
  journeyTimes: JourneyTime[];
  layoverAirports: string[];
  maxPrice: number | null;
}

export const EMPTY_FILTERS: FlightFilters = {
  stops: [],
  airlines: [],
  outboundTimes: [],
  returnTimes: [],
  journeyTimes: [],
  layoverAirports: [],
  maxPrice: null,
};

export function toItineraries(offers: FlightOffer[]): Itinerary[] {
  const grouped = new Map<string, FlightOffer[]>();

  for (const offer of offers) {
    const key = JSON.stringify([
      offer.airlineName,
      offer.slices.map((slice) => [
        slice.flightNumber,
        slice.departureTime,
        slice.arrivalTime,
        slice.layovers.map((layover) => layover.airportCode),
      ]),
    ]);
    const fares = grouped.get(key);
    if (fares) fares.push(offer);
    else grouped.set(key, [offer]);
  }

  return [...grouped.values()].map((group) => {
    const fares = group.sort(
      (a, b) => Number(a.totalAmount) - Number(b.totalAmount),
    );
    const offer = fares[0];
    const legs = offer.slices.map((slice) => durationMinutes(slice.duration));
    return {
      offer,
      fares,
      price: Number(offer.totalAmount),
      minutes: legs.reduce((total, leg) => total + leg, 0),
      longestLeg: Math.max(0, ...legs),
      stops: Math.max(0, ...offer.slices.map((slice) => slice.stops)),
    };
  });
}

/** Groups 2, 3, ... stops together as "2+". */
export function stopGroup(stops: number): number {
  return Math.min(stops, 2);
}

export function timeOfDay(dateTime: string): TimeOfDay {
  const hour = Number(dateTime.slice(11, 13));
  if (hour < 6) return "early";
  if (hour < 12) return "morning";
  if (hour < 18) return "afternoon";
  return "evening";
}

export function journeyTime(minutes: number): JourneyTime {
  if (minutes < 12 * 60) return "under-12";
  if (minutes < 18 * 60) return "12-18";
  if (minutes < 24 * 60) return "18-24";
  return "over-24";
}

export function layoversOf(itinerary: Itinerary) {
  return itinerary.offer.slices.flatMap((slice) => slice.layovers);
}

function allows<T>(selected: T[], value: T): boolean {
  return selected.length === 0 || selected.includes(value);
}

export function filterItineraries(
  itineraries: Itinerary[],
  filters: FlightFilters,
): Itinerary[] {
  return itineraries.filter((itinerary) => {
    const { offer, price, stops, longestLeg } = itinerary;
    const [outbound, inbound] = offer.slices;
    return (
      allows(filters.stops, stopGroup(stops)) &&
      allows(filters.airlines, offer.airlineName) &&
      allows(filters.journeyTimes, journeyTime(longestLeg)) &&
      (filters.layoverAirports.length === 0 ||
        layoversOf(itinerary).some((layover) =>
          filters.layoverAirports.includes(layover.airportCode),
        )) &&
      (filters.maxPrice === null || price <= filters.maxPrice) &&
      (!outbound ||
        allows(filters.outboundTimes, timeOfDay(outbound.departureTime))) &&
      (!inbound || allows(filters.returnTimes, timeOfDay(inbound.departureTime)))
    );
  });
}

export function sortItineraries(
  itineraries: Itinerary[],
  sort: SortKey,
): Itinerary[] {
  const byPrice = (a: Itinerary, b: Itinerary) => a.price - b.price;
  const byTime =
    (field: "departureTime" | "arrivalTime", direction: 1 | -1) =>
    (a: Itinerary, b: Itinerary) =>
      direction *
      (a.offer.slices[0]?.[field] ?? "").localeCompare(
        b.offer.slices[0]?.[field] ?? "",
      );

  // Best value weighs price and travel time equally, each against the lowest.
  const lowestPrice = Math.min(...itineraries.map((item) => item.price)) || 1;
  const shortest = Math.min(...itineraries.map((item) => item.minutes)) || 1;
  const value = (item: Itinerary) =>
    item.price / lowestPrice + item.minutes / shortest;

  const compare = {
    cheapest: byPrice,
    fastest: (a: Itinerary, b: Itinerary) => a.minutes - b.minutes,
    best: (a: Itinerary, b: Itinerary) => value(a) - value(b),
    "departure-earliest": byTime("departureTime", 1),
    "departure-latest": byTime("departureTime", -1),
    "arrival-earliest": byTime("arrivalTime", 1),
    "arrival-latest": byTime("arrivalTime", -1),
  }[sort];

  return [...itineraries].sort((a, b) => compare(a, b) || byPrice(a, b));
}

export function countActiveFilters(filters: FlightFilters): number {
  return (
    filters.stops.length +
    filters.airlines.length +
    filters.outboundTimes.length +
    filters.returnTimes.length +
    filters.journeyTimes.length +
    filters.layoverAirports.length +
    (filters.maxPrice === null ? 0 : 1)
  );
}

export function formatMoney(amount: number, currency: string): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}
