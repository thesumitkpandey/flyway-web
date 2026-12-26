"use client";

import { SearchX, SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import {
  countActiveFilters,
  EMPTY_FILTERS,
  filterItineraries,
  type FlightFilters,
  type Itinerary,
  type SortKey,
  sortItineraries,
} from "@/lib/flightResults";
import type { FlightSearchCriteria } from "@/lib/flightSearchParams";
import { DateStrip } from "./DateStrip";
import { FilterPanel } from "./FilterPanel";
import { FlightCard } from "./FlightCard";
import { ResultsMessage } from "./ResultsMessage";
import { SortBar } from "./SortBar";

export function FlightResults({
  itineraries,
  search,
  minDate,
}: {
  itineraries: Itinerary[];
  search: FlightSearchCriteria;
  minDate: string;
}) {
  const [filters, setFilters] = useState<FlightFilters>(EMPTY_FILTERS);
  const [sort, setSort] = useState<SortKey>("cheapest");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const matches = sortItineraries(filterItineraries(itineraries, filters), sort);
  const activeFilters = countActiveFilters(filters);

  function changeFilters(next: FlightFilters) {
    setFilters(next);
  }

  function changeSort(next: SortKey) {
    setSort(next);
  }

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-7">
      <h1 className="sr-only">
        Flights from {search.origin.cityName} to {search.destination.cityName}
      </h1>

      <aside
        aria-label="Filters"
        className="lg:sticky lg:top-[8.75rem] lg:max-h-[calc(100dvh-9.75rem)] lg:overflow-y-auto lg:pl-1 lg:pr-3"
      >
        <div className="flex items-center justify-between gap-3 bg-white lg:sticky lg:top-0 lg:z-10 lg:pb-3">
          <div>
            <h2 className="text-lg font-bold text-ink">Filters</h2>
            <p aria-live="polite" className="text-sm text-ink-soft">
              {matches.length} {matches.length === 1 ? "Flight" : "Flights"} Found
            </p>
          </div>
          <div className="flex items-center gap-3">
            {activeFilters ? (
              <button
                type="button"
                onClick={() => changeFilters(EMPTY_FILTERS)}
                className="rounded text-sm font-semibold text-theme-active hover:underline focus-visible:outline-2 focus-visible:outline-theme-active"
              >
                Clear all
              </button>
            ) : null}
            <button
              type="button"
              aria-expanded={filtersOpen}
              aria-controls="flight-filters"
              onClick={() => setFiltersOpen((open) => !open)}
              className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-ink ring-1 ring-ink/20 focus-visible:outline-2 focus-visible:outline-theme-active lg:hidden"
            >
              <SlidersHorizontal className="size-4" aria-hidden="true" />
              {filtersOpen ? "Hide" : "Show"}
              {activeFilters ? ` (${activeFilters})` : ""}
            </button>
          </div>
        </div>
        <div
          id="flight-filters"
          className={`${filtersOpen ? "mt-3 block" : "hidden"} lg:mt-0 lg:block`}
        >
          <FilterPanel
            itineraries={itineraries}
            filters={filters}
            search={search}
            onChange={changeFilters}
          />
        </div>
      </aside>

      <section aria-label="Flights" className="min-w-0 space-y-3">
        <DateStrip search={search} minDate={minDate} />
        <SortBar
          itineraries={matches}
          search={search}
          value={sort}
          onChange={changeSort}
        />

        {matches.length === 0 ? (
          <ResultsMessage
            icon={SearchX}
            title="No flights match these filters"
            body="Remove a filter or two to see more options on this route."
            action={
              <button
                type="button"
                className="btn-block"
                onClick={() => changeFilters(EMPTY_FILTERS)}
              >
                Clear all filters
              </button>
            }
          />
        ) : (
          <ul className="space-y-3">
            {matches.map((itinerary) => (
              <li key={itinerary.offer.offerId}>
                <FlightCard itinerary={itinerary} search={search} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
