"use client";

import { ConfigProvider, DatePicker } from "antd";
import dayjs from "dayjs";
import { Plus, Trash2 } from "lucide-react";
import { useId, useState } from "react";
import { CABINS } from "@/lib/cabins";
import type { CabinClass } from "@/lib/flightSearchParams";
import type { Traveller } from "@/types/flights/traveller";
import { DismissOverlay } from "./DismissOverlay";
import { FieldTrigger, type FieldVariant } from "./FieldTrigger";

const MAX_TRAVELLERS = 9;
const DEFAULT_DOB_VIEW = dayjs("1998-01-01");

type TravelerPickerProps = {
  travellers: Traveller[];
  maxDob: string;
  onTravellersChange: (travellers: Traveller[]) => void;
  /** Pass both to choose the cabin here too. */
  cabin?: CabinClass;
  onCabinChange?: (cabin: CabinClass) => void;
  variant?: FieldVariant;
};

export function travelerSummary(travellers: Traveller[]): string {
  const total = travellers.length;
  return `${total} ${total === 1 ? "Traveller" : "Travellers"}`;
}

function getAgeLabel(dob: string, refDate: dayjs.Dayjs): string | null {
  if (!dob) return null;
  const parsed = dayjs(dob);
  if (!parsed.isValid()) return null;
  const years = refDate.diff(parsed, "year");
  if (years < 0) return null;
  return years === 0 ? "Infant" : `${years} yrs`;
}

export function TravelerPicker({
  travellers,
  maxDob,
  onTravellersChange,
  cabin,
  onCabinChange,
  variant = "card",
}: TravelerPickerProps) {
  const cabinLabel = CABINS.find((item) => item.value === cabin)?.label;
  const dialogId = useId();
  const [open, setOpen] = useState(false);
  const total = travellers.length;
  const maxDay = dayjs(maxDob);

  function addTraveller() {
    if (travellers.length >= MAX_TRAVELLERS) return;
    onTravellersChange([
      ...travellers,
      { id: `t-${Date.now()}-${travellers.length}`, dob: "" },
    ]);
  }

  function removeTraveller(id: string) {
    if (travellers.length <= 1) return;
    onTravellersChange(travellers.filter((t) => t.id !== id));
  }

  function updateDob(id: string, dob: string) {
    onTravellersChange(
      travellers.map((t) => (t.id === id ? { ...t, dob } : t)),
    );
  }

  return (
    <div className={`relative min-w-0 ${open ? "z-40" : ""}`}>
      <FieldTrigger
        variant={variant}
        label={cabinLabel ? "Traveller & Class" : "Travellers"}
        value={[travelerSummary(travellers), cabinLabel]
          .filter(Boolean)
          .join(", ")}
        hint={`${total} ${total === 1 ? "seat" : "seats"}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={dialogId}
        onClick={() => setOpen(true)}
      />

      {open ? (
        <>
          <DismissOverlay onClose={() => setOpen(false)} label="Close travellers" />
          <ConfigProvider
            theme={{
              token: {
                colorPrimary: "#da0e29",
                borderRadius: 6,
                fontFamily: "var(--font-sans)",
              },
            }}
          >
            <div
              id={dialogId}
              role="dialog"
              aria-label="Travellers"
              className="absolute top-[calc(100%+0.6rem)] right-0 z-50 w-[min(23rem,calc(100vw-2rem))] overflow-hidden rounded-md border border-ink/10 bg-white shadow-[0_24px_60px_-20px_rgba(16,20,28,0.3)]"
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  event.preventDefault();
                  setOpen(false);
                }
              }}
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-3 border-b border-ink/8 bg-paper/55 px-5 py-3.5">
                <div>
                  <h3 className="font-display text-base font-semibold tracking-tight text-ink">
                    Travellers
                  </h3>
                  <p className="mt-0.5 text-xs text-ink-soft">
                    Enter each traveller&apos;s date of birth
                  </p>
                </div>
                <span className="rounded-md bg-white px-2 py-1 text-[11px] font-semibold text-ink-soft ring-1 ring-ink/10">
                  {total} of {MAX_TRAVELLERS}
                </span>
              </div>

              {/* Traveller DOB list */}
              <div className="max-h-64 space-y-3 overflow-y-auto px-5 py-4">
                {travellers.map((traveller, index) => {
                  const ageLabel = getAgeLabel(traveller.dob, maxDay);
                  return (
                    <div key={traveller.id} className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-ink">
                            Traveller {index + 1}
                          </span>
                          {ageLabel ? (
                            <span className="rounded bg-theme-inactive px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-theme-active">
                              {ageLabel}
                            </span>
                          ) : null}
                        </div>
                        {travellers.length > 1 ? (
                          <button
                            type="button"
                            aria-label={`Remove traveller ${index + 1}`}
                            onClick={() => removeTraveller(traveller.id)}
                            className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-ink-faint transition hover:bg-theme-inactive/70 hover:text-theme-active"
                          >
                            <Trash2 className="size-3" aria-hidden="true" />
                            Remove
                          </button>
                        ) : null}
                      </div>

                      <DatePicker
                        className="passenger-dob-picker"
                        format="DD MMM YYYY"
                        placeholder="DD MMM YYYY"
                        value={traveller.dob ? dayjs(traveller.dob) : null}
                        defaultPickerValue={DEFAULT_DOB_VIEW}
                        disabledDate={(current) =>
                          Boolean(current && current.isAfter(maxDay, "day"))
                        }
                        allowClear={false}
                        inputReadOnly={false}
                        onChange={(date) =>
                          updateDob(
                            traveller.id,
                            date ? date.format("YYYY-MM-DD") : "",
                          )
                        }
                      />
                    </div>
                  );
                })}

                {travellers.length < MAX_TRAVELLERS ? (
                  <button
                    type="button"
                    onClick={addTraveller}
                    className="flex w-full items-center justify-center gap-1.5 rounded-md border border-dashed border-ink/20 px-3 py-2 text-xs font-semibold text-ink-soft transition hover:border-theme-active/50 hover:bg-theme-inactive/30 hover:text-theme-active"
                  >
                    <Plus className="size-3.5" aria-hidden="true" />
                    Add another traveller
                  </button>
                ) : null}
              </div>

              {onCabinChange ? (
                <div className="border-t border-ink/8 px-5 py-4">
                  <p className="mb-2 text-xs font-semibold text-ink">
                    Cabin class
                  </p>
                  <div
                    role="radiogroup"
                    aria-label="Cabin class"
                    className="grid grid-cols-4 gap-1 rounded-md bg-paper p-1"
                  >
                    {CABINS.map((item) => (
                      <button
                        key={item.value}
                        type="button"
                        role="radio"
                        aria-checked={cabin === item.value}
                        onClick={() => onCabinChange(item.value)}
                        className={`rounded-md py-2 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-theme-active ${
                          cabin === item.value
                            ? "bg-theme-dark text-white shadow-sm"
                            : "text-ink-soft hover:text-ink"
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* Footer */}
              <div className="flex items-center justify-between gap-3 border-t border-ink/8 bg-paper/55 px-5 py-3">
                <p className="text-xs font-medium text-ink-soft">
                  {total} {total === 1 ? "traveller" : "travellers"}
                </p>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-md bg-theme-active px-5 py-2 text-xs font-bold tracking-[0.1em] text-white uppercase shadow-xs transition hover:bg-theme-active/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-theme-active"
                >
                  Done
                </button>
              </div>
            </div>
          </ConfigProvider>
        </>
      ) : null}
    </div>
  );
}
