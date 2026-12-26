"use client";

import { ChevronDown, Clock, Ticket } from "lucide-react";
import { Fragment, useId, useState } from "react";
import {
  dayOffset,
  durationMinutes,
  formatClock,
  formatDisplayDate,
  formatMinutes,
  minutesBetween,
} from "@/lib/date";
import { formatMoney, type Itinerary } from "@/lib/flightResults";
import type { FlightSearchCriteria } from "@/lib/flightSearchParams";
import type { FlightSlice } from "@/types/flights/search";
import { AirlineLogo } from "./AirlineLogo";
import { FareOptions } from "./FareOptions";

/** City names for each leg. The return leg runs the other way. */
function legCities(search: FlightSearchCriteria, index: number) {
  const cities = [search.origin.cityName, search.destination.cityName];
  return index === 0 ? cities : cities.reverse();
}

function stopsLabel(slice: FlightSlice): string {
  if (slice.stops === 0) return "Non Stop";
  const codes = slice.layovers.map((layover) => layover.airportCode).join(", ");
  return `${slice.stops} ${slice.stops === 1 ? "Stop" : "Stops"}${codes ? ` · ${codes}` : ""}`;
}

function LegRow({
  slice,
  from,
  to,
}: {
  slice: FlightSlice;
  from: string;
  to: string;
}) {
  const extraDays = dayOffset(slice.departureTime, slice.arrivalTime);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_5.5rem_minmax(0,1fr)] items-center gap-3 sm:grid-cols-[minmax(0,1fr)_8rem_minmax(0,1fr)]">
      <div className="min-w-0">
        <p className="text-lg leading-tight font-bold text-ink">
          {formatClock(slice.departureTime)}
        </p>
        <p className="mt-0.5 flex gap-1 text-[13px] font-medium text-ink-soft">
          <span className="truncate">{from}</span>
          <span>({slice.origin})</span>
        </p>
      </div>
      <div className="text-center text-xs font-medium text-ink-soft">
        <p>{formatMinutes(durationMinutes(slice.duration))}</p>
        <div aria-hidden="true" className="my-2 h-px bg-ink/25" />
        <p
          className={slice.stops === 0 ? "font-semibold text-theme-active" : ""}
        >
          {stopsLabel(slice)}
        </p>
      </div>
      <div className="min-w-0 text-right">
        <p className="text-lg leading-tight font-bold text-ink">
          {formatClock(slice.arrivalTime)}
          {extraDays > 0 ? (
            <sup className="ml-1 text-[11px] font-semibold text-theme-active">
              +{extraDays}
              <span className="sr-only">
                {extraDays === 1 ? " day" : " days"}
              </span>
            </sup>
          ) : null}
        </p>
        <p className="mt-0.5 flex justify-end gap-1 text-[13px] font-medium text-ink-soft">
          <span className="truncate">{to}</span>
          <span>({slice.destination})</span>
        </p>
      </div>
    </div>
  );
}

/** Splits a leg into its flights, with the wait before each connection. */
function toFlights(slice: FlightSlice, from: string, to: string) {
  const stops = slice.layovers.map((layover) => ({
    place: `${layover.cityName || layover.airportName} (${layover.airportCode})`,
    airport: layover.airportName,
    arrives: layover.arrivalTime,
    departs: layover.departureTime,
  }));

  return [...stops, null].map((stop, index) => {
    const previous = index > 0 ? stops[index - 1] : null;
    return {
      from: previous?.place ?? `${from} (${slice.origin})`,
      fromAirport: previous?.airport ?? "",
      departs: previous?.departs ?? slice.departureTime,
      to: stop?.place ?? `${to} (${slice.destination})`,
      toAirport: stop?.airport ?? "",
      arrives: stop?.arrives ?? slice.arrivalTime,
      layover: previous
        ? `${formatMinutes(minutesBetween(previous.arrives, previous.departs))} layover in ${previous.place}`
        : null,
    };
  });
}

function LegDetails({
  title,
  slice,
  from,
  to,
}: {
  title: string | null;
  slice: FlightSlice;
  from: string;
  to: string;
}) {
  return (
    <section className="rounded-xl border border-ink/10 bg-paper/50 p-4">
      <div className="mb-4 flex flex-wrap items-center gap-2 text-xs">
        {title ? (
          <span className="rounded bg-theme-inactive px-2 py-0.5 font-semibold text-theme-active">
            {title}
          </span>
        ) : null}
        <span className="font-semibold text-ink">{slice.flightNumber}</span>
        <span className="text-ink-soft">
          {formatMinutes(durationMinutes(slice.duration))} in total
        </span>
      </div>
      {toFlights(slice, from, to).map((flight) => (
        <Fragment key={flight.departs}>
          {flight.layover ? (
            <p className="my-4 flex items-center justify-center gap-2 rounded-lg bg-theme-inactive/60 px-3 py-1.5 text-center text-xs font-semibold text-ink">
              <Clock className="size-3.5 shrink-0" aria-hidden="true" />
              {flight.layover}
            </p>
          ) : null}
          <div className="grid grid-cols-[minmax(0,1fr)_3rem_minmax(0,1fr)] gap-3 sm:grid-cols-[minmax(0,1fr)_7rem_minmax(0,1fr)]">
            <div>
              <p className="text-sm font-semibold text-ink">{flight.from}</p>
              <p className="text-lg font-bold text-ink">
                {formatClock(flight.departs)}
              </p>
              <p className="text-xs text-ink-soft">
                {formatDisplayDate(flight.departs)}
              </p>
              <p className="mt-1 text-xs text-ink-soft">{flight.fromAirport}</p>
            </div>
            <div aria-hidden="true" className="mt-8 h-px bg-ink/25" />
            <div className="text-right">
              <p className="text-sm font-semibold text-ink">{flight.to}</p>
              <p className="text-lg font-bold text-ink">
                {formatClock(flight.arrives)}
              </p>
              <p className="text-xs text-ink-soft">
                {formatDisplayDate(flight.arrives)}
              </p>
              <p className="mt-1 text-xs text-ink-soft">{flight.toAirport}</p>
            </div>
          </div>
        </Fragment>
      ))}
    </section>
  );
}

export function FlightCard({
  itinerary,
  search,
}: {
  itinerary: Itinerary;
  search: FlightSearchCriteria;
}) {
  const detailsId = useId();
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [faresOpen, setFaresOpen] = useState(false);
  const { offer, price, fares } = itinerary;
  const roundTrip = offer.slices.length > 1;
  const travellers = search.travellers.length;
  const priceNote = [
    roundTrip ? "Round trip" : "",
    travellers > 1 ? `${travellers} travellers` : "",
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <article className="overflow-hidden rounded-xl border border-ink/12 bg-white transition hover:border-ink/25 hover:shadow-lift">
      <div className="grid gap-4 bg-linear-to-r from-theme-inactive/35 to-transparent to-35% px-4 py-4 sm:px-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-6">
        <div className="grid gap-4 md:grid-cols-[11.5rem_minmax(0,1fr)] md:items-center">
          <div className="flex items-center gap-3">
            <AirlineLogo src={offer.airlineLogo} className="size-11 md:size-13" />
            <div className="min-w-0">
              <h2 className="text-sm leading-tight font-semibold text-ink">
                {offer.airlineName}
              </h2>
              <p className="mt-0.5 text-xs font-medium text-ink-soft">
                {offer.slices
                  .map((slice) => slice.flightNumber)
                  .filter(Boolean)
                  .join(", ")}
              </p>
            </div>
          </div>
          <div className="space-y-4">
            {offer.slices.map((slice, index) => {
              const [from, to] = legCities(search, index);
              return (
                <LegRow
                  key={`${slice.origin}-${slice.departureTime}`}
                  slice={slice}
                  from={from}
                  to={to}
                />
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 md:w-60 md:justify-end">
          <div className="md:text-right">
            <p className="text-xl leading-tight font-extrabold text-ink">
              {formatMoney(price, offer.totalCurrency)}
            </p>
            {priceNote ? (
              <p className="mt-0.5 text-xs font-medium text-ink-soft">
                {priceNote}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => setFaresOpen(true)}
            className="h-10 shrink-0 rounded-lg bg-theme-active px-6 text-sm font-bold text-white shadow-[inset_0_-3px_0_rgba(0,0,0,0.18)] transition hover:bg-theme-active/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-theme-active"
          >
            View Fares
          </button>
        </div>
      </div>

      <div className="flex min-h-9 items-center justify-between gap-3 border-t border-ink/10 bg-paper/60 px-4 sm:px-5">
        <p className="flex min-w-0 items-center gap-2 text-[13px] font-semibold text-ink-soft">
          <Ticket className="size-3.5 shrink-0 text-theme-active" aria-hidden="true" />
          <span className="truncate">
            {fares.length === 1
              ? "1 fare available"
              : `${fares.length} fares, up to ${formatMoney(Number(fares[fares.length - 1].totalAmount), offer.totalCurrency)}`}
          </span>
        </p>
        <button
          type="button"
          aria-expanded={detailsOpen}
          aria-controls={detailsId}
          onClick={() => setDetailsOpen((value) => !value)}
          className="inline-flex shrink-0 items-center gap-1 rounded py-2 text-[13px] font-semibold text-theme-active hover:underline focus-visible:outline-2 focus-visible:outline-theme-active"
        >
          Flight Details
          <ChevronDown
            className={`size-4 transition-transform ${detailsOpen ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
        </button>
      </div>

      {detailsOpen ? (
        <div id={detailsId} className="space-y-3 border-t border-ink/10 p-4">
          {offer.slices.map((slice, index) => {
            const [from, to] = legCities(search, index);
            return (
              <LegDetails
                key={`${slice.origin}-${slice.departureTime}`}
                title={roundTrip ? (index === 0 ? "Outbound" : "Return") : null}
                slice={slice}
                from={from}
                to={to}
              />
            );
          })}
        </div>
      ) : null}

      <FareOptions
        open={faresOpen}
        itinerary={itinerary}
        onClose={() => setFaresOpen(false)}
      />
    </article>
  );
}
