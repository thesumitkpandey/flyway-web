"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatShortDate, isoAfter } from "@/lib/date";
import {
  type FlightSearchCriteria,
  toSearchParams,
} from "@/lib/flightSearchParams";

const DAYS = 7;

const arrowClass =
  "grid w-9 shrink-0 place-items-center rounded-lg text-ink-soft transition hover:bg-paper hover:text-ink focus-visible:outline-2 focus-visible:outline-theme-active disabled:cursor-not-allowed disabled:text-ink-faint/50 disabled:hover:bg-transparent";

export function DateStrip({
  search,
  minDate,
}: {
  search: FlightSearchCriteria;
  minDate: string;
}) {
  const router = useRouter();
  const [start, setStart] = useState(() => {
    const centred = isoAfter(search.depart, -3);
    return centred < minDate ? minDate : centred;
  });
  const days = Array.from({ length: DAYS }, (_, index) => isoAfter(start, index));

  function shift(by: number) {
    const next = isoAfter(start, by);
    setStart(next < minDate ? minDate : next);
  }

  function choose(depart: string) {
    const params = toSearchParams({
      ...search,
      depart,
      returnDate:
        search.tripType === "round-trip" && search.returnDate < depart
          ? isoAfter(depart, 1)
          : search.returnDate,
    });
    router.push(`/flights?${params.toString()}`);
  }

  return (
    <div
      role="group"
      aria-label="Change departure date"
      className="flex gap-1 rounded-xl border border-ink/12 bg-white p-1"
    >
      <button
        type="button"
        aria-label="Earlier dates"
        disabled={start <= minDate}
        onClick={() => shift(-DAYS)}
        className={arrowClass}
      >
        <ChevronLeft className="size-4" aria-hidden="true" />
      </button>
      <div className="flex min-w-0 flex-1 gap-1 overflow-x-auto">
        {days.map((day) => {
          const active = day === search.depart;
          const [weekday, date] = formatShortDate(day).split(", ");
          return (
            <button
              key={day}
              type="button"
              aria-pressed={active}
              onClick={() => choose(day)}
              className={`min-w-20 flex-1 rounded-lg border-t-[3px] px-2 pt-1.5 pb-2 text-center transition focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-theme-active ${
                active
                  ? "border-theme-active bg-paper text-theme-active"
                  : "border-transparent text-ink hover:bg-paper"
              }`}
            >
              <span
                className={`block text-xs font-medium ${active ? "" : "text-ink-soft"}`}
              >
                {weekday}
              </span>
              <span className="block text-sm font-bold">{date}</span>
            </button>
          );
        })}
      </div>
      <button
        type="button"
        aria-label="Later dates"
        onClick={() => shift(DAYS)}
        className={arrowClass}
      >
        <ChevronRight className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}
