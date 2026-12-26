import type { Airport } from "@/types/airports/airport";
import type { SearchRequest } from "@/types/flights/search";
import type { Traveller } from "@/types/flights/traveller";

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

/** A search form before the cities are chosen. */
type FlightSearchDraft = Omit<FlightSearchCriteria, "origin" | "destination"> & {
  origin: Airport | null;
  destination: Airport | null;
};

/** The finished search, or null while something is missing or invalid. */
export function completeSearch(
  draft: FlightSearchDraft,
  today: string,
): FlightSearchCriteria | null {
  const { origin, destination, depart, returnDate, tripType, travellers } = draft;
  if (!origin || !destination || origin.iataCode === destination.iataCode) {
    return null;
  }
  if (!depart) return null;
  if (tripType === "round-trip" && (!returnDate || returnDate < depart)) {
    return null;
  }
  if (!travellers.length || travellers.some(({ dob }) => !dob || dob > today)) {
    return null;
  }
  return { ...draft, origin, destination };
}

const VALID_CABINS = new Set<CabinClass>([
  "economy",
  "premium",
  "business",
  "first",
]);

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function toSearchParams(search: FlightSearchCriteria): URLSearchParams {
  const params = new URLSearchParams();
  params.set("tripType", search.tripType);
  params.set("from", search.origin.iataCode);
  params.set("to", search.destination.iataCode);
  if (search.origin.cityName) params.set("fromCity", search.origin.cityName);
  if (search.origin.airportName)
    params.set("fromAirport", search.origin.airportName);
  if (search.destination.cityName)
    params.set("toCity", search.destination.cityName);
  if (search.destination.airportName)
    params.set("toAirport", search.destination.airportName);
  params.set("depart", search.depart);
  if (search.tripType === "round-trip" && search.returnDate) {
    params.set("return", search.returnDate);
  }
  params.set("cabin", search.cabin);
  params.set(
    "dobs",
    search.travellers
      .map((t) => t.dob)
      .filter(Boolean)
      .join(","),
  );
  return params;
}

export type RawSearchParams = Record<string, string | string[] | undefined>;

function firstValue(raw: string | string[] | undefined): string | undefined {
  return Array.isArray(raw) ? raw[0] : raw;
}

export function fromSearchParams(
  raw: RawSearchParams,
): FlightSearchCriteria | null {
  const from = firstValue(raw.from)?.trim().toUpperCase();
  const to = firstValue(raw.to)?.trim().toUpperCase();
  const depart = firstValue(raw.depart)?.trim();
  const returnDate = firstValue(raw.return)?.trim() ?? "";
  const rawTripType = firstValue(raw.tripType);
  const tripType: TripType =
    rawTripType === "round-trip" || (rawTripType !== "one-way" && returnDate)
      ? "round-trip"
      : "one-way";
  const rawCabin = firstValue(raw.cabin) as CabinClass | undefined;
  const cabin: CabinClass =
    rawCabin && VALID_CABINS.has(rawCabin) ? rawCabin : "economy";
  const dobsRaw = firstValue(raw.dobs) ?? "";
  const dobs = dobsRaw
    .split(",")
    .map((d) => d.trim())
    .filter((d) => ISO_DATE_RE.test(d));

  if (!from || !to || !depart || !ISO_DATE_RE.test(depart) || dobs.length === 0) {
    return null;
  }
  if (tripType === "round-trip" && (!returnDate || !ISO_DATE_RE.test(returnDate))) {
    return null;
  }

  return {
    tripType,
    origin: {
      iataCode: from,
      cityName: firstValue(raw.fromCity)?.trim() || from,
      airportName: firstValue(raw.fromAirport)?.trim() || from,
    },
    destination: {
      iataCode: to,
      cityName: firstValue(raw.toCity)?.trim() || to,
      airportName: firstValue(raw.toAirport)?.trim() || to,
    },
    depart,
    returnDate,
    cabin,
    travellers: dobs.map((dob, index) => ({
      id: `t-${index + 1}`,
      dob,
    })),
  };
}

export function toSearchRequest(search: FlightSearchCriteria): SearchRequest {
  const slices = [
    {
      origin: search.origin.iataCode,
      destination: search.destination.iataCode,
      departureDate: search.depart,
    },
  ];

  if (search.tripType === "round-trip" && search.returnDate) {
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
