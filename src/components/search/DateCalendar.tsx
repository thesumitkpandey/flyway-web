"use client";

import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isBefore,
  isSameDay,
  isSameMonth,
  parseISO,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useId, useState } from "react";
import {
  formatDisplayDate,
  formatShortDate,
  formatWeekday,
  toIsoDate,
} from "@/lib/date";
import { DismissOverlay } from "./DismissOverlay";
import { FieldTrigger, type FieldVariant } from "./FieldTrigger";

type DateFieldProps = {
  label: string;
  value: string;
  min: string;
  disabled?: boolean;
  disabledHint?: string;
  onChange: (value: string) => void;
  onDisabledClick?: () => void;
  variant?: FieldVariant;
};

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

export function DateField({
  label,
  value,
  min,
  disabled,
  disabledHint,
  onChange,
  onDisabledClick,
  variant = "card",
}: DateFieldProps) {
  const dialogId = useId();
  const dateLabel =
    variant === "bar"
      ? formatShortDate(value) || "Select date"
      : formatDisplayDate(value);
  const [open, setOpen] = useState(false);
  const selected = value ? parseISO(value) : startOfDay(new Date());
  const [visibleMonth, setVisibleMonth] = useState(startOfMonth(selected));
  const minDate = startOfDay(parseISO(min));

  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(visibleMonth)),
    end: endOfWeek(endOfMonth(visibleMonth)),
  });

  function openCalendar() {
    if (disabled) {
      onDisabledClick?.();
      return;
    }
    setVisibleMonth(startOfMonth(selected));
    setOpen(true);
  }

  return (
    <div className={`relative min-w-0 ${open ? "z-40" : ""}`}>
      <FieldTrigger
        variant={variant}
        label={label}
        value={disabled ? disabledHint || "Add date" : dateLabel}
        hint={
          disabled
            ? "Tap to add a return"
            : value
              ? formatWeekday(value)
              : "Choose a date"
        }
        muted={disabled || !value}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={dialogId}
        onClick={openCalendar}
      />

      {open ? (
        <>
          <DismissOverlay onClose={() => setOpen(false)} label={`Close ${label} calendar`} />
          <div
            id={dialogId}
            role="dialog"
            aria-label={`${label} calendar`}
            className="absolute top-[calc(100%+0.5rem)] left-0 z-50 w-[min(20.5rem,calc(100vw-2.5rem))] rounded-md bg-white p-4 shadow-lift ring-1 ring-ink/10"
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                setOpen(false);
              }
            }}
          >
            <div className="mb-3 flex items-center justify-between">
              <button
                type="button"
                aria-label="Previous month"
                className="grid size-9 place-items-center rounded-md text-ink-soft transition hover:bg-paper hover:text-ink"
                onClick={() => setVisibleMonth((month) => addMonths(month, -1))}
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
              </button>
              <p className="font-display text-sm font-semibold tracking-tight">
                {format(visibleMonth, "MMMM yyyy")}
              </p>
              <button
                type="button"
                aria-label="Next month"
                className="grid size-9 place-items-center rounded-md text-ink-soft transition hover:bg-paper hover:text-ink"
                onClick={() => setVisibleMonth((month) => addMonths(month, 1))}
              >
                <ChevronRight className="size-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold tracking-wide text-ink-faint uppercase">
              {WEEKDAYS.map((day) => (
                <span key={day} className="py-1">
                  {day}
                </span>
              ))}
            </div>

            <div className="mt-1 grid grid-cols-7 gap-1">
              {days.map((day) => {
                const iso = toIsoDate(day);
                const outside = !isSameMonth(day, visibleMonth);
                const unavailable = isBefore(startOfDay(day), minDate);
                const isSelected = value ? isSameDay(day, parseISO(value)) : false;

                return (
                  <button
                    key={iso}
                    type="button"
                    disabled={unavailable}
                    onClick={() => {
                      onChange(iso);
                      setOpen(false);
                    }}
                    className={`grid size-9 place-items-center rounded-md text-sm font-semibold transition ${isSelected
                        ? "bg-theme-active text-white"
                        : unavailable
                          ? "cursor-not-allowed text-ink-faint/50"
                          : outside
                            ? "text-ink-faint hover:bg-paper"
                            : "text-ink hover:bg-theme-inactive"
                      }`}
                  >
                    {format(day, "d")}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
