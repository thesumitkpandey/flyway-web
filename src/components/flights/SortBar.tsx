"use client";

import {
  BadgeDollarSign,
  Check,
  ChevronDown,
  type LucideIcon,
  Star,
  Zap,
} from "lucide-react";
import { useId, useState } from "react";
import { DismissOverlay } from "@/components/search/DismissOverlay";
import { formatMinutes } from "@/lib/date";
import {
  formatMoney,
  type Itinerary,
  type SortKey,
  sortItineraries,
} from "@/lib/flightResults";
import type { FlightSearchCriteria } from "@/lib/flightSearchParams";
import { AirlineLogo } from "./AirlineLogo";

const priceOf = ({ price, offer }: Itinerary) =>
  formatMoney(price, offer.totalCurrency);

const TILES: {
  key: SortKey;
  label: string;
  icon: LucideIcon;
  /** The headline figure of the flight this sort puts first. */
  preview: (first: Itinerary) => string;
}[] = [
  { key: "cheapest", label: "Cheapest", icon: BadgeDollarSign, preview: priceOf },
  {
    key: "fastest",
    label: "Fastest",
    icon: Zap,
    preview: ({ minutes }) => formatMinutes(minutes),
  },
  { key: "best", label: "Best Value", icon: Star, preview: priceOf },
];

export function SortBar({
  itineraries,
  search,
  value,
  onChange,
}: {
  itineraries: Itinerary[];
  search: FlightSearchCriteria;
  value: SortKey;
  onChange: (value: SortKey) => void;
}) {
  const menuId = useId();
  const [open, setOpen] = useState(false);
  const others: { key: SortKey; label: string }[] = [
    {
      key: "departure-earliest",
      label: `Departure from ${search.origin.cityName} (Earliest)`,
    },
    {
      key: "departure-latest",
      label: `Departure from ${search.origin.cityName} (Latest)`,
    },
    {
      key: "arrival-earliest",
      label: `Arrival at ${search.destination.cityName} (Earliest)`,
    },
    {
      key: "arrival-latest",
      label: `Arrival at ${search.destination.cityName} (Latest)`,
    },
  ];
  const otherActive = others.find((option) => option.key === value);

  return (
    <div
      role="group"
      aria-label="Sort flights"
      className="flex flex-col gap-2 rounded-xl bg-ink/8 p-2 md:flex-row md:items-center md:gap-3"
    >
      <p className="px-2 text-sm font-bold whitespace-nowrap text-ink max-md:sr-only">
        Sort By:
      </p>

      <div className="grid min-w-0 flex-1 grid-cols-3 gap-2 md:gap-3">
        {TILES.map(({ key, label, icon: Icon, preview }) => {
          const active = key === value;
          const first = sortItineraries(itineraries, key)[0];
          return (
            <button
              key={key}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(key)}
              className={`flex min-w-0 items-center gap-2.5 rounded-lg bg-white p-2 text-left ring-1 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-theme-active ${
                active ? "ring-theme-active" : "ring-transparent hover:ring-ink/20"
              }`}
            >
              <span
                className={`hidden size-10 shrink-0 place-items-center rounded-lg sm:grid ${
                  active
                    ? "bg-theme-active text-white"
                    : "bg-theme-inactive text-theme-active"
                }`}
              >
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold text-ink">
                  {label}
                </span>
                <span className="block truncate text-sm text-ink-soft">
                  {first ? preview(first) : "–"}
                </span>
              </span>
              {first ? (
                <AirlineLogo
                  src={first.offer.airlineLogo}
                  className="hidden size-8 xl:block"
                />
              ) : null}
            </button>
          );
        })}
      </div>

      <div className={`relative md:w-56 ${open ? "z-40" : ""}`}>
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen(true)}
          className={`flex h-11 w-full items-center justify-between gap-2 rounded-lg bg-white px-3 text-sm font-bold ring-1 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-theme-active ${
            otherActive
              ? "text-theme-active ring-theme-active"
              : "text-ink ring-ink/20 hover:ring-ink/40"
          }`}
        >
          <span className="truncate">
            {otherActive?.label ?? "Other Sort Options"}
          </span>
          <ChevronDown
            className={`size-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
        </button>
        {open ? (
          <>
            <DismissOverlay
              onClose={() => setOpen(false)}
              label="Close sort options"
            />
            <div
              id={menuId}
              role="menu"
              className="absolute top-[calc(100%+0.5rem)] right-0 z-50 w-full min-w-72 rounded-xl bg-white py-2 shadow-lift ring-1 ring-ink/10"
              onKeyDown={(event) => {
                if (event.key === "Escape") setOpen(false);
              }}
            >
              {others.map((option, index) => (
                <button
                  key={option.key}
                  type="button"
                  role="menuitemradio"
                  aria-checked={option.key === value}
                  autoFocus={index === 0}
                  onClick={() => {
                    onChange(option.key);
                    setOpen(false);
                  }}
                  className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm text-ink transition hover:bg-paper focus-visible:bg-paper focus-visible:outline-none"
                >
                  {option.label}
                  {option.key === value ? (
                    <Check
                      className="size-4 shrink-0 text-theme-active"
                      aria-hidden="true"
                    />
                  ) : null}
                </button>
              ))}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
