"use client";

import {
  ChevronDown,
  type LucideIcon,
  MoonStar,
  Sun,
  SunMedium,
  Sunrise,
} from "lucide-react";
import { type ReactNode, useId, useState } from "react";
import {
  type FlightFilters,
  formatMoney,
  type Itinerary,
  type JourneyTime,
  journeyTime,
  layoversOf,
  stopGroup,
  type TimeOfDay,
  timeOfDay,
} from "@/lib/flightResults";
import type { FlightSearchCriteria } from "@/lib/flightSearchParams";

const STOP_LABELS = ["Non Stop", "1 Stop", "2+ Stops"];
const LAYOVERS_SHOWN = 5;

const TIMES: {
  value: TimeOfDay;
  label: string;
  range: string;
  icon: LucideIcon;
}[] = [
  { value: "early", label: "Early Morning", range: "Before 6 AM", icon: Sunrise },
  { value: "morning", label: "Morning", range: "6 AM - 12 PM", icon: SunMedium },
  { value: "afternoon", label: "Mid-Day", range: "12 PM - 6 PM", icon: Sun },
  { value: "evening", label: "Night", range: "After 6 PM", icon: MoonStar },
];

const JOURNEYS: { value: JourneyTime; label: string }[] = [
  { value: "under-12", label: "Under 12h" },
  { value: "12-18", label: "12h - 18h" },
  { value: "18-24", label: "18h - 24h" },
  { value: "over-24", label: "24h+" },
];

function toggle<T>(values: T[], value: T): T[] {
  return values.includes(value)
    ? values.filter((item) => item !== value)
    : [...values, value];
}

/** The cheapest price for each value, where a flight can have several values. */
function lowestPriceBy<T>(
  itineraries: Itinerary[],
  valuesOf: (itinerary: Itinerary) => T[],
): Map<T, number> {
  const lowest = new Map<T, number>();
  for (const itinerary of itineraries) {
    for (const value of valuesOf(itinerary)) {
      lowest.set(value, Math.min(lowest.get(value) ?? Infinity, itinerary.price));
    }
  }
  return lowest;
}

function Section({
  title,
  defaultOpen = false,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const contentId = useId();
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="border-t border-ink/12">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={contentId}
          onClick={() => setOpen((value) => !value)}
          className="flex w-full items-center justify-between gap-3 py-3.5 text-left text-[15px] font-semibold text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-theme-active"
        >
          <span className="truncate">{title}</span>
          <ChevronDown
            className={`size-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
        </button>
      </h3>
      {open ? (
        <div id={contentId} className="px-0.5 pb-4">
          {children}
        </div>
      ) : null}
    </section>
  );
}

function CheckRow({
  label,
  detail,
  checked,
  onChange,
}: {
  label: string;
  detail?: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-3 py-1.5 text-sm text-ink">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="size-4 shrink-0 accent-theme-active"
      />
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {detail ? <span className="shrink-0 text-ink-soft">{detail}</span> : null}
    </label>
  );
}

function TimeGrid({
  selected,
  prices,
  currency,
  onToggle,
}: {
  selected: TimeOfDay[];
  prices: Map<TimeOfDay, number>;
  currency: string;
  onToggle: (value: TimeOfDay) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2.5">
      {TIMES.map(({ value, label, range, icon: Icon }) => {
        const active = selected.includes(value);
        const price = prices.get(value);
        return (
          <button
            key={value}
            type="button"
            aria-pressed={active}
            disabled={price === undefined}
            onClick={() => onToggle(value)}
            className={`flex flex-col items-center rounded-md border px-1 py-2.5 text-center transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-theme-active disabled:cursor-not-allowed disabled:opacity-45 ${
              active
                ? "border-theme-active bg-theme-inactive/60 text-theme-active"
                : "border-ink/20 text-ink enabled:hover:border-ink/50"
            }`}
          >
            <Icon className="size-6 stroke-[1.5]" aria-hidden="true" />
            <span className="mt-1 text-sm">{label}</span>
            <span className="text-[11px] font-medium text-ink-soft">{range}</span>
            <span className="mt-0.5 text-xs font-bold">
              {price === undefined ? "No flights" : formatMoney(price, currency)}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function FilterPanel({
  itineraries,
  filters,
  search,
  onChange,
}: {
  itineraries: Itinerary[];
  filters: FlightFilters;
  search: FlightSearchCriteria;
  onChange: (filters: FlightFilters) => void;
}) {
  const [allLayovers, setAllLayovers] = useState(false);
  const currency = itineraries[0].offer.totalCurrency;
  const money = (price: number) => formatMoney(price, currency);

  const prices = itineraries.map((itinerary) => itinerary.price);
  // Rounded up, so the lowest setting still includes the cheapest flight.
  const lowest = Math.ceil(Math.min(...prices));
  const highest = Math.ceil(Math.max(...prices));
  const maxPrice = filters.maxPrice ?? highest;

  const stops = [
    ...lowestPriceBy(itineraries, (item) => [stopGroup(item.stops)]),
  ].sort(([a], [b]) => a - b);
  const airlines = [
    ...lowestPriceBy(itineraries, (item) => [item.offer.airlineName]),
  ];
  const cheapestAirline = [...airlines].sort(([, a], [, b]) => a - b)[0][0];
  airlines.sort(([a], [b]) => a.localeCompare(b));
  const journeys = lowestPriceBy(itineraries, (item) => [
    journeyTime(item.longestLeg),
  ]);
  const departurePrices = (leg: number) =>
    lowestPriceBy(itineraries, ({ offer }) =>
      offer.slices[leg] ? [timeOfDay(offer.slices[leg].departureTime)] : [],
    );

  const layoverNames = new Map(
    itineraries
      .flatMap(layoversOf)
      .map((layover) => [
        layover.airportCode,
        `${layover.cityName || layover.airportName} (${layover.airportCode})`,
      ]),
  );
  const layovers = [
    ...lowestPriceBy(itineraries, (item) =>
      layoversOf(item).map((layover) => layover.airportCode),
    ),
  ].sort(([a], [b]) =>
    (layoverNames.get(a) ?? a).localeCompare(layoverNames.get(b) ?? b),
  );
  const shownLayovers = allLayovers ? layovers : layovers.slice(0, LAYOVERS_SHOWN);

  const toggleStop = (group: number) =>
    onChange({ ...filters, stops: toggle(filters.stops, group) });
  const toggleAirline = (airline: string) =>
    onChange({ ...filters, airlines: toggle(filters.airlines, airline) });
  const toggleOutbound = (value: TimeOfDay) =>
    onChange({
      ...filters,
      outboundTimes: toggle(filters.outboundTimes, value),
    });

  return (
    <>
      <Section title="Popular Filters" defaultOpen>
        {stops[0][0] === 0 ? (
          <CheckRow
            label="Non Stop"
            checked={filters.stops.includes(0)}
            onChange={() => toggleStop(0)}
          />
        ) : null}
        <CheckRow
          label={`${cheapestAirline} Flights`}
          checked={filters.airlines.includes(cheapestAirline)}
          onChange={() => toggleAirline(cheapestAirline)}
        />
        <CheckRow
          label="Morning Departures"
          checked={filters.outboundTimes.includes("morning")}
          onChange={() => toggleOutbound("morning")}
        />
        <CheckRow
          label="Late Departures"
          checked={filters.outboundTimes.includes("evening")}
          onChange={() => toggleOutbound("evening")}
        />
      </Section>

      <Section title="Stops" defaultOpen>
        {stops.map(([group, price]) => (
          <CheckRow
            key={group}
            label={STOP_LABELS[group]}
            detail={money(price)}
            checked={filters.stops.includes(group)}
            onChange={() => toggleStop(group)}
          />
        ))}
      </Section>

      {highest > lowest ? (
        <Section title="Price" defaultOpen>
          <div className="px-1">
            <input
              type="range"
              aria-label="Maximum price"
              aria-valuetext={money(maxPrice)}
              min={lowest}
              max={highest}
              value={maxPrice}
              onChange={(event) => {
                const next = Number(event.target.value);
                onChange({ ...filters, maxPrice: next >= highest ? null : next });
              }}
              className="w-full cursor-pointer accent-theme-active"
            />
          </div>
          <div className="mt-1 flex justify-between text-sm text-ink">
            <span>{money(lowest)}</span>
            <span className="font-bold">{money(maxPrice)}</span>
          </div>
        </Section>
      ) : null}

      <Section title={`Departure from ${search.origin.iataCode}`} defaultOpen>
        <TimeGrid
          selected={filters.outboundTimes}
          prices={departurePrices(0)}
          currency={currency}
          onToggle={toggleOutbound}
        />
      </Section>

      {search.tripType === "round-trip" ? (
        <Section title={`Departure from ${search.destination.iataCode}`}>
          <TimeGrid
            selected={filters.returnTimes}
            prices={departurePrices(1)}
            currency={currency}
            onToggle={(value) =>
              onChange({
                ...filters,
                returnTimes: toggle(filters.returnTimes, value),
              })
            }
          />
        </Section>
      ) : null}

      <Section title="Airline">
        {airlines.map(([airline, price]) => (
          <CheckRow
            key={airline}
            label={airline}
            detail={money(price)}
            checked={filters.airlines.includes(airline)}
            onChange={() => toggleAirline(airline)}
          />
        ))}
      </Section>

      <Section title="Journey time">
        {JOURNEYS.filter(({ value }) => journeys.has(value)).map(
          ({ value, label }) => (
            <CheckRow
              key={value}
              label={label}
              detail={money(journeys.get(value) ?? 0)}
              checked={filters.journeyTimes.includes(value)}
              onChange={() =>
                onChange({
                  ...filters,
                  journeyTimes: toggle(filters.journeyTimes, value),
                })
              }
            />
          ),
        )}
      </Section>

      {layovers.length ? (
        <Section title="Layover airport">
          {shownLayovers.map(([code, price]) => (
            <CheckRow
              key={code}
              label={layoverNames.get(code) ?? code}
              detail={money(price)}
              checked={filters.layoverAirports.includes(code)}
              onChange={() =>
                onChange({
                  ...filters,
                  layoverAirports: toggle(filters.layoverAirports, code),
                })
              }
            />
          ))}
          {layovers.length > LAYOVERS_SHOWN ? (
            <button
              type="button"
              onClick={() => setAllLayovers((value) => !value)}
              className="mt-1 text-sm font-semibold text-theme-active hover:underline"
            >
              {allLayovers
                ? "Show fewer"
                : `+${layovers.length - LAYOVERS_SHOWN} more`}
            </button>
          ) : null}
        </Section>
      ) : null}
    </>
  );
}
