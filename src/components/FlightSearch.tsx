"use client";

import { ArrowLeftRight, Loader2, Search } from "lucide-react";
import { AirportSearch } from "@/components/search/AirportSearch";
import { DateField } from "@/components/search/DateCalendar";
import { TravelerPicker } from "@/components/search/TravelerPicker";
import {
  type FlightSearchFormOptions,
  useFlightSearchForm,
} from "@/components/search/useFlightSearchForm";
import { CABINS } from "@/lib/cabins";

export function FlightSearch(options: FlightSearchFormOptions) {
  const { minDate } = options;
  const form = useFlightSearchForm(options);
  const { tripType, origin, destination, depart, cabin, loading } = form;

  return (
    <div id="flight-search" className="relative z-20 scroll-mt-24">
      <form
        aria-label="Flight search"
        className="relative overflow-visible rounded-md bg-white p-3 shadow-search ring-1 ring-ink/8 sm:p-4"
        onSubmit={(event) => {
          event.preventDefault();
          form.submit();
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
                onClick={() => form.changeTripType(value)}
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
                onClick={() => form.setCabin(item.value)}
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
              onSelect={form.setOrigin}
            />
          </div>

          <div className="relative md:pl-4">
            <button
              type="button"
              onClick={form.swapAirports}
              aria-label="Swap origin and destination"
              className="absolute top-1/2 left-0 z-20 hidden size-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-md bg-white text-theme-active shadow-md ring-1 ring-ink/10 transition hover:scale-105 md:grid"
            >
              <ArrowLeftRight className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={form.swapAirports}
              aria-label="Swap origin and destination"
              className="absolute -top-3 right-4 z-20 grid size-9 place-items-center rounded-md bg-white text-theme-active shadow-md ring-1 ring-ink/10 md:hidden"
            >
              <ArrowLeftRight className="size-4" aria-hidden="true" />
            </button>
            <AirportSearch
              label="To"
              value={destination}
              excludeCode={origin?.iataCode}
              onSelect={form.setDestination}
            />
          </div>

          <DateField
            label="Departure"
            value={depart}
            min={minDate}
            onChange={form.changeDepart}
          />

          <DateField
            label="Return"
            value={form.returnDate}
            min={depart || minDate}
            disabled={tripType === "one-way"}
            disabledHint="Add return"
            onChange={form.changeReturn}
            onDisabledClick={() => form.changeTripType("round-trip")}
          />

          <TravelerPicker
            travellers={form.travellers}
            maxDob={minDate}
            onTravellersChange={form.setTravellers}
          />
        </div>

        <div className="mt-3 flex flex-col items-stretch justify-end gap-3 px-1 sm:flex-row sm:items-center">
          <button
            type="submit"
            disabled={loading || !form.isComplete}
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
