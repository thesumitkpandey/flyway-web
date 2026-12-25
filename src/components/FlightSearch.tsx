"use client";

import {
  AlertCircle,
  ArrowLeftRight,
  Loader2,
  Search,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { AirportSearch } from "@/components/search/AirportSearch";
import { DateField } from "@/components/search/DateCalendar";
import {
  TravelerPicker,
  type Traveller,
} from "@/components/search/TravelerPicker";
import { api, type ApiResponse, getApiErrorMessage } from "@/lib/api";
import { isoAfter } from "@/lib/date";
import type { Airport } from "@/types/airports/airport";
import type { FlightOffer } from "@/types/flights/search";

type TripType = "round-trip" | "one-way";
type CabinClass = "economy" | "premium" | "business" | "first";

const CABINS: { value: CabinClass; label: string }[] = [
  { value: "economy", label: "Economy" },
  { value: "premium", label: "Premium" },
  { value: "business", label: "Business" },
  { value: "first", label: "First" },
];

const DEFAULT_ORIGIN: Airport = {
  iataCode: "LHR",
  cityName: "London",
  airportName: "Heathrow Airport",
};

const DEFAULT_DESTINATION: Airport = {
  iataCode: "NYC",
  cityName: "New York",
  airportName: "All Airports",
};

type FlightSearchProps = {
  initialFrom?: string;
  initialTo?: string;
  initialDepart: string;
  initialReturn: string;
  minDate: string;
};

function defaultAirport(code: string | undefined, fallback: Airport): Airport {
  if (!code) return fallback;
  const normalized = code.trim().toUpperCase();
  if (normalized === fallback.iataCode) return fallback;
  return { iataCode: normalized, cityName: normalized, airportName: "Loading airport..." };
}

function passengerPayload(travellers: Traveller[]) {
  return travellers.map((traveller, index) => ({
    name: `Traveller ${index + 1}`,
    dob: traveller.dob,
  }));
}

export function FlightSearch({
  initialFrom,
  initialTo,
  initialDepart,
  initialReturn,
  minDate,
}: FlightSearchProps) {
  const [tripType, setTripType] = useState<TripType>("one-way");
  const [origin, setOrigin] = useState(() =>
    defaultAirport(initialFrom, DEFAULT_ORIGIN),
  );
  const [destination, setDestination] = useState(() =>
    defaultAirport(initialTo, DEFAULT_DESTINATION),
  );
  const [depart, setDepart] = useState(initialDepart);
  const [returnDate, setReturnDate] = useState(initialReturn);
  const [travellers, setTravellers] = useState<Traveller[]>([
    { id: "t-1", dob: "" },
  ]);
  const [cabin, setCabin] = useState<CabinClass>("economy");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setOrigin(defaultAirport(initialFrom, DEFAULT_ORIGIN));
  }, [initialFrom]);

  useEffect(() => {
    setDestination(defaultAirport(initialTo, DEFAULT_DESTINATION));
  }, [initialTo]);

  useEffect(() => {
    async function hydrateAirport(
      code: string | undefined,
      fallback: Airport,
      apply: (airport: Airport) => void,
    ) {
      if (!code || code.trim().toUpperCase() === fallback.iataCode) return;
      try {
        const { data } = await api.get<ApiResponse<Airport>>(
          "/api/v1/airports/search",
          { params: { keyword: code } },
        );
        const airports = data.results ?? [];
        const match =
          airports.find(
            (airport) => airport.iataCode.toUpperCase() === code.toUpperCase(),
          ) ?? airports[0];
        if (match) apply(match);
      } catch {
        // Keep the code placeholder if the lookup misses.
      }
    }

    void hydrateAirport(initialFrom, DEFAULT_ORIGIN, setOrigin);
    void hydrateAirport(initialTo, DEFAULT_DESTINATION, setDestination);
  }, [initialFrom, initialTo]);

  const tripLabel = useMemo(
    () =>
      tripType === "round-trip"
        ? `${origin.cityName} to ${destination.cityName}, returning`
        : `${origin.cityName} to ${destination.cityName}`,
    [destination.cityName, origin.cityName, tripType],
  );

  function swapAirports() {
    setOrigin(destination);
    setDestination(origin);
    setError("");
  }

  function changeDepart(value: string) {
    setDepart(value);
    if (returnDate && returnDate < value) {
      setReturnDate(isoAfter(value, 1));
    }
    setError("");
  }

  function enableReturn() {
    setTripType("round-trip");
    setReturnDate((current) => current || isoAfter(depart, 3));
  }

  async function submit() {
    if (origin.iataCode === destination.iataCode) {
      setError("Choose two different cities for this trip.");
      return;
    }
    if (!depart) {
      setError("Choose a departure date.");
      return;
    }
    if (tripType === "round-trip" && (!returnDate || returnDate < depart)) {
      setError("Choose a return date on or after departure.");
      return;
    }
    const missingIndex = travellers.findIndex((t) => !t.dob);
    if (missingIndex !== -1) {
      setError(`Enter date of birth for Traveller ${missingIndex + 1}.`);
      return;
    }
    const futureIndex = travellers.findIndex((t) => t.dob > minDate);
    if (futureIndex !== -1) {
      setError(`Date of birth for Traveller ${futureIndex + 1} cannot be in the future.`);
      return;
    }

    const slices = [
      {
        origin: origin.iataCode,
        destination: destination.iataCode,
        departureDate: depart,
      },
    ];

    if (tripType === "round-trip") {
      slices.push({
        origin: destination.iataCode,
        destination: origin.iataCode,
        departureDate: returnDate,
      });
    }

    setLoading(true);
    setError("");

    try {
      await api.post<ApiResponse<FlightOffer>>("/api/v1/flights", {
        slices,
        passengers: passengerPayload(travellers),
      });
    } catch (caught) {
      setError(
        getApiErrorMessage(
          caught,
          "Flights could not be loaded. Try again in a moment.",
        ),
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div id="flight-search" className="relative z-20 scroll-mt-24">
      <form
        aria-label="Flight search"
        className="relative overflow-visible rounded-md bg-white p-3 shadow-search ring-1 ring-ink/8 sm:p-4"
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 px-2 pt-1 pb-3">
          <div className="inline-flex rounded-md bg-paper p-1">
            {(
              [
                ["one-way", "One way"],
                ["round-trip", "Round trip"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => {
                  setTripType(value);
                  if (value === "round-trip" && !returnDate) {
                    setReturnDate(isoAfter(depart, 3));
                  }
                  setError("");
                }}
                className={`rounded-md px-4 py-2 text-xs font-bold tracking-[0.12em] uppercase transition ${tripType === value
                  ? "bg-theme-active text-white shadow-sm"
                  : "text-ink-soft hover:text-ink"
                  }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div
            role="radiogroup"
            aria-label="Cabin class"
            className="inline-flex rounded-md bg-paper p-1"
          >
            {CABINS.map((item) => (
              <button
                key={item.value}
                type="button"
                role="radio"
                aria-checked={cabin === item.value}
                onClick={() => setCabin(item.value)}
                className={`rounded-md px-3.5 py-2 text-xs font-bold tracking-[0.08em] uppercase transition ${cabin === item.value
                  ? "bg-theme-dark text-white shadow-sm"
                  : "text-ink-soft hover:text-ink"
                  }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-1 rounded-md bg-paper/70 p-1 md:grid-cols-[1.2fr_1.2fr_0.95fr_0.95fr_1.05fr]">
          <div className="md:pr-4">
            <AirportSearch
              label="From"
              value={origin}
              excludeCode={destination.iataCode}
              onSelect={setOrigin}
            />
          </div>

          <div className="relative md:pl-4">
            <button
              type="button"
              onClick={swapAirports}
              aria-label="Swap origin and destination"
              className="absolute top-1/2 left-0 z-20 hidden size-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-md bg-white text-theme-active shadow-md ring-1 ring-ink/10 transition hover:scale-105 md:grid"
            >
              <ArrowLeftRight className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={swapAirports}
              aria-label="Swap origin and destination"
              className="absolute -top-3 right-4 z-20 grid size-9 place-items-center rounded-md bg-white text-theme-active shadow-md ring-1 ring-ink/10 md:hidden"
            >
              <ArrowLeftRight className="size-4" aria-hidden="true" />
            </button>
            <AirportSearch
              label="To"
              value={destination}
              excludeCode={origin.iataCode}
              onSelect={setDestination}
            />
          </div>

          <DateField
            label="Departure"
            value={depart}
            min={minDate}
            onChange={changeDepart}
          />

          <DateField
            label="Return"
            value={returnDate}
            min={depart || minDate}
            disabled={tripType === "one-way"}
            disabledHint="Add return"
            onChange={(value) => {
              setReturnDate(value);
              setTripType("round-trip");
              setError("");
            }}
            onDisabledClick={enableReturn}
          />

          <TravelerPicker
            travellers={travellers}
            maxDob={minDate}
            onTravellersChange={(next) => {
              setTravellers(next);
              setError("");
            }}
          />
        </div>

        {error ? (
          <p
            role="alert"
            className="mt-3 flex items-center gap-2 rounded-md bg-theme-inactive px-4 py-2.5 text-sm font-semibold text-theme-active"
          >
            <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
            {error}
          </p>
        ) : null}

        <div className="mt-3 flex flex-col items-stretch justify-between gap-3 px-1 sm:flex-row sm:items-center">
          <p className="px-2 text-sm text-ink-soft">{tripLabel}</p>
          <button
            type="submit"
            disabled={loading}
            className="btn-block min-w-48 disabled:cursor-wait"
          >
            {loading ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Search className="size-4" aria-hidden="true" />
            )}
            {loading ? "Searching" : "Search flights"}
          </button>
        </div>
      </form>
    </div>
  );
}
