"use client";

import { ArrowLeftRight, Pencil } from "lucide-react";
import { useState } from "react";
import { AirportSearch } from "@/components/search/AirportSearch";
import { DateField } from "@/components/search/DateCalendar";
import {
  TravelerPicker,
  travelerSummary,
} from "@/components/search/TravelerPicker";
import { TripTypeMenu } from "@/components/search/TripTypeMenu";
import {
  type FlightSearchFormOptions,
  useFlightSearchForm,
} from "@/components/search/useFlightSearchForm";
import { formatShortDate } from "@/lib/date";

/**
 * The search as a single row. Below the desktop width it folds into a summary
 * that opens for editing, so the flights stay near the top of the screen.
 */
export function ResultsSearchBar(options: FlightSearchFormOptions) {
  const { minDate, initialSearch } = options;
  const form = useFlightSearchForm(options);
  const { tripType, origin, destination, depart, returnDate } = form;
  const [editing, setEditing] = useState(!initialSearch);

  return (
    <form
      aria-label="Flight search"
      className="relative z-20 rounded-2xl bg-theme-dark bg-linear-to-r from-theme-active/80 to-theme-active/30 px-4 py-4 shadow-search sm:px-6 lg:py-5"
      onSubmit={(event) => {
        event.preventDefault();
        if (form.submit()) setEditing(false);
      }}
    >
      {initialSearch && !editing ? (
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="flex w-full items-center justify-between gap-3 rounded text-left text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white lg:hidden"
        >
          <span className="min-w-0">
            <span className="block truncate text-base font-bold">
              {initialSearch.origin.cityName} to{" "}
              {initialSearch.destination.cityName}
            </span>
            <span className="mt-0.5 block truncate text-[13px] font-medium text-white/80">
              {formatShortDate(initialSearch.depart)}
              {initialSearch.tripType === "round-trip"
                ? ` – ${formatShortDate(initialSearch.returnDate)}`
                : ""}
              {` · ${travelerSummary(initialSearch.travellers)}`}
            </span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-white/15 px-3 py-2 text-[13px] font-bold">
            <Pencil className="size-3.5" aria-hidden="true" />
            Edit
          </span>
        </button>
      ) : null}

      <div
        className={`${editing ? "grid" : "hidden"} gap-x-5 gap-y-4 md:grid-cols-2 lg:grid lg:grid-cols-[minmax(0,0.85fr)_minmax(0,2.7fr)_minmax(0,0.95fr)_minmax(0,0.95fr)_minmax(0,1.35fr)_auto] lg:items-center`}
      >
        <TripTypeMenu value={tripType} onChange={form.changeTripType} />

        <div className="grid gap-x-3 gap-y-4 md:col-span-2 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:items-center lg:col-span-1">
          <AirportSearch
            variant="bar"
            label="From"
            value={origin}
            excludeCode={destination?.iataCode}
            onSelect={form.setOrigin}
          />
          <button
            type="button"
            onClick={form.swapAirports}
            aria-label="Swap origin and destination"
            className="grid size-8 place-items-center justify-self-end rounded-full bg-white/15 text-white ring-1 ring-white/50 transition hover:bg-white/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white max-md:-my-2"
          >
            <ArrowLeftRight
              className="size-3.5 max-md:rotate-90"
              aria-hidden="true"
            />
          </button>
          <AirportSearch
            variant="bar"
            label="To"
            value={destination}
            excludeCode={origin?.iataCode}
            onSelect={form.setDestination}
          />
        </div>

        <DateField
          variant="bar"
          label="Departure"
          value={depart}
          min={minDate}
          onChange={form.changeDepart}
        />
        <DateField
          variant="bar"
          label="Return"
          value={returnDate}
          min={depart || minDate}
          disabled={tripType === "one-way"}
          disabledHint="Select Return"
          onChange={form.changeReturn}
          onDisabledClick={() => form.changeTripType("round-trip")}
        />
        <TravelerPicker
          variant="bar"
          travellers={form.travellers}
          maxDob={minDate}
          onTravellersChange={form.setTravellers}
          cabin={form.cabin}
          onCabinChange={form.setCabin}
        />

        <button
          type="submit"
          disabled={form.loading || !form.isComplete}
          className="h-12 rounded-lg bg-theme-active px-8 text-[15px] font-bold text-white shadow-[inset_0_-3px_0_rgba(0,0,0,0.18)] transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          Search
        </button>
      </div>
    </form>
  );
}
