"use client";

import { Loader2, MapPin, Plane } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { api, type ApiResponse, getApiErrorMessage } from "@/lib/api";
import type { Airport } from "@/types/airports/airport";
import { DismissOverlay } from "./DismissOverlay";

function airportLabel(airport: Airport): string {
  return `${airport.cityName} (${airport.iataCode})`;
}

type AirportSearchProps = {
  label: string;
  value: Airport;
  excludeCode?: string;
  onSelect: (airport: Airport) => void;
};

export function AirportSearch({
  label,
  value,
  excludeCode,
  onSelect,
}: AirportSearchProps) {
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Airport[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [error, setError] = useState("");

  const suggestions = useMemo(
    () =>
      results
        .filter((airport) => airport.iataCode !== excludeCode)
        .slice(0, 8),
    [excludeCode, results],
  );

  useEffect(() => {
    if (!open) return;

    const keyword = query.trim();
    if (!keyword) {
      setResults([]);
      setLoading(false);
      setError("");
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const { data } = await api.get<ApiResponse<Airport>>(
          "/api/v1/airports/search",
          { params: { keyword } },
        );
        setResults(data.results ?? []);
        setActiveIndex(0);
      } catch (caught) {
        setResults([]);
        setError(getApiErrorMessage(caught, "Airports could not be loaded."));
      } finally {
        setLoading(false);
      }
    }, 220);

    return () => clearTimeout(timer);
  }, [open, query]);

  function openPicker() {
    setOpen(true);
    setQuery("");
    setActiveIndex(0);
    requestAnimationFrame(() => inputRef.current?.select());
  }

  function closePicker() {
    setOpen(false);
    setQuery("");
  }

  function choose(airport: Airport) {
    onSelect(airport);
    closePicker();
  }

  return (
    <div className={`relative min-w-0 ${open ? "z-40" : ""}`}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={openPicker}
        className="flex w-full flex-col rounded-md px-4 py-3.5 text-left transition hover:bg-paper/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-theme-active"
      >
        <span className="field-label">{label}</span>
        <span className="mt-1 truncate font-display text-[1.35rem] leading-none font-semibold tracking-tight text-ink">
          {value.cityName}
        </span>
        <span className="mt-1.5 truncate text-xs font-medium text-ink-soft">
          {value.iataCode} · {value.airportName}
        </span>
      </button>

      {open ? (
        <>
          <DismissOverlay onClose={closePicker} label={`Close ${label} search`} />
          <div className="absolute top-[calc(100%+0.5rem)] left-0 z-50 w-[min(22rem,calc(100vw-2.5rem))] overflow-hidden rounded-md bg-white shadow-lift ring-1 ring-ink/10">
            <div className="border-b border-ink/8 p-3">
              <input
                ref={inputRef}
                value={query}
                autoFocus
                placeholder={`Search ${label.toLowerCase()} city or airport`}
                aria-autocomplete="list"
                aria-controls={listId}
                aria-activedescendant={
                  suggestions[activeIndex]
                    ? `${listId}-${suggestions[activeIndex].iataCode}`
                    : undefined
                }
                className="field-value rounded-md bg-paper px-3 py-2.5"
                onChange={(event) => {
                  setQuery(event.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Escape") {
                    event.preventDefault();
                    closePicker();
                  }
                  if (event.key === "ArrowDown") {
                    event.preventDefault();
                    setActiveIndex((index) =>
                      Math.min(index + 1, Math.max(suggestions.length - 1, 0)),
                    );
                  }
                  if (event.key === "ArrowUp") {
                    event.preventDefault();
                    setActiveIndex((index) => Math.max(index - 1, 0));
                  }
                  if (event.key === "Enter" && suggestions[activeIndex]) {
                    event.preventDefault();
                    choose(suggestions[activeIndex]);
                  }
                }}
              />
            </div>

            <ul id={listId} role="listbox" className="max-h-72 overflow-y-auto py-1.5">
              {loading ? (
                <li className="flex items-center gap-2 px-4 py-3 text-sm text-ink-soft">
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  Searching airports
                </li>
              ) : null}

              {!loading && error ? (
                <li className="px-4 py-3 text-sm text-theme-active">{error}</li>
              ) : null}

              {!loading && !error && !query.trim() ? (
                <li className="px-4 py-3 text-sm text-ink-soft">
                  Type a city name or airport code to search.
                </li>
              ) : null}

              {!loading && !error && query.trim() && suggestions.length === 0 ? (
                <li className="px-4 py-3 text-sm text-ink-soft">
                  No airports match that search.
                </li>
              ) : null}

              {!loading &&
                suggestions.map((airport, index) => {
                  const selected = airport.iataCode === value.iataCode;
                  const active = index === activeIndex;
                  return (
                    <li key={airport.iataCode} role="presentation">
                      <button
                        type="button"
                        id={`${listId}-${airport.iataCode}`}
                        role="option"
                        aria-selected={selected}
                        className={`flex w-full items-start gap-3 px-4 py-2.5 text-left transition ${active ? "bg-theme-inactive/70" : "hover:bg-paper"
                          }`}
                        onMouseEnter={() => setActiveIndex(index)}
                        onClick={() => choose(airport)}
                      >
                        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md bg-theme-inactive text-theme-active">
                          {selected ? (
                            <Plane className="size-3.5" aria-hidden="true" />
                          ) : (
                            <MapPin className="size-3.5" aria-hidden="true" />
                          )}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold text-ink">
                            {airportLabel(airport)}
                          </span>
                          <span className="block truncate text-xs text-ink-soft">
                            {airport.airportName}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
            </ul>
          </div>
        </>
      ) : null}
    </div>
  );
}
