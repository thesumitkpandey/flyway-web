"use client";

import { ArrowLeftRight, Loader2, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { AirportSearch } from "@/components/search/AirportSearch";
import { DateField } from "@/components/search/DateField";
import { TravelerPicker } from "@/components/search/TravelerPicker";
import { api, type ApiResponse } from "@/lib/api";
import { CABINS } from "@/lib/cabins";
import { isoAfter } from "@/lib/date";
import {
  type CabinClass,
  completeSearch,
  toSearchParams,
  type TripType,
} from "@/lib/flightSearchParams";
import type { Airport } from "@/types/airports/airport";
import type { Traveller } from "@/types/flights/traveller";

function placeholderAirport(code?: string): Airport | null {
  const iataCode = code?.trim().toUpperCase();
  if (!iataCode) return null;
  return { iataCode, cityName: iataCode, airportName: "Loading airport..." };
}

export function FlightSearch({
  initialFrom,
  initialTo,
  initialDepart,
  initialReturn,
  minDate,
}: {
  initialFrom?: string;
  initialTo?: string;
  initialDepart: string;
  initialReturn: string;
  minDate: string;
}) {
  const router = useRouter();
  const [loading, startNavigation] = useTransition();
  const [tripType, setTripType] = useState<TripType>("one-way");
  const [origin, setOrigin] = useState(() => placeholderAirport(initialFrom));
  const [destination, setDestination] = useState(() =>
    placeholderAirport(initialTo),
  );
  const [depart, setDepart] = useState(initialDepart);
  const [returnDate, setReturnDate] = useState(initialReturn);
  const [travellers, setTravellers] = useState<Traveller[]>([
    { id: "t-1", dob: "" },
  ]);
  const [cabin, setCabin] = useState<CabinClass>("economy");

  const search = completeSearch(
    { tripType, origin, destination, depart, returnDate, travellers, cabin },
    minDate,
  );

  // A destination link changes the route while keeping the dates and travellers.
  const [linkedRoute, setLinkedRoute] = useState({ initialFrom, initialTo });
  if (
    linkedRoute.initialFrom !== initialFrom ||
    linkedRoute.initialTo !== initialTo
  ) {
    setLinkedRoute({ initialFrom, initialTo });
    setOrigin(placeholderAirport(initialFrom));
    setDestination(placeholderAirport(initialTo));
  }

  // Links carry airport codes only, so look up the names to show.
  useEffect(() => {
    async function loadAirport(
      code: string | undefined,
      apply: (airport: Airport) => void,
    ) {
      const keyword = code?.trim().toUpperCase();
      if (!keyword) return;
      try {
        const { data } = await api.get<ApiResponse<Airport>>(
          "/api/v1/airports/search",
          { params: { keyword } },
        );
        const airports = data.results ?? [];
        const match =
          airports.find(
            (airport) => airport.iataCode.toUpperCase() === keyword,
          ) ?? airports[0];
        if (match) apply(match);
      } catch {
        // Keep the code placeholder if the lookup misses.
      }
    }

    void loadAirport(initialFrom, setOrigin);
    void loadAirport(initialTo, setDestination);
  }, [initialFrom, initialTo]);

  function swapAirports() {
    setOrigin(destination);
    setDestination(origin);
  }

  function changeTripType(value: TripType) {
    setTripType(value);
    if (value === "round-trip" && !returnDate && depart) {
      setReturnDate(isoAfter(depart, 3));
    }
  }

  function changeDepart(value: string) {
    setDepart(value);
    if (returnDate && returnDate < value) {
      setReturnDate(isoAfter(value, 1));
    }
  }

  function changeReturn(value: string) {
    setReturnDate(value);
    setTripType("round-trip");
  }

  function submit() {
    if (!search) return;
    startNavigation(() => router.push(`/flights?${toSearchParams(search)}`));
  }

  return (
    <div id="flight-search" className="relative z-20 scroll-mt-24">
      <form
        aria-label="Flight search"
        className="relative overflow-visible rounded-md bg-white p-3 shadow-search ring-1 ring-ink/8 sm:p-4"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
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
                onClick={() => changeTripType(value)}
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
              excludeCode={destination?.iataCode}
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
              excludeCode={origin?.iataCode}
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
            onChange={changeReturn}
            onDisabledClick={() => changeTripType("round-trip")}
          />

          <TravelerPicker
            travellers={travellers}
            maxDob={minDate}
            onTravellersChange={setTravellers}
          />
        </div>

        <div className="mt-3 flex flex-col items-stretch justify-end gap-3 px-1 sm:flex-row sm:items-center">
          <button
            type="submit"
            disabled={loading || !search}
            className="btn-block min-w-48 disabled:cursor-not-allowed"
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
