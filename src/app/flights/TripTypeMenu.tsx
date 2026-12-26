"use client";

import { Check, ChevronDown } from "lucide-react";
import { useId, useState } from "react";
import type { TripType } from "@/lib/flightSearchParams";
import { DismissOverlay } from "@/components/search/DismissOverlay";
import { FieldTrigger } from "@/components/search/FieldTrigger";

const TRIP_TYPES: { value: TripType; label: string }[] = [
  { value: "one-way", label: "One Way" },
  { value: "round-trip", label: "Round Trip" },
];

export function TripTypeMenu({
  value,
  onChange,
}: {
  value: TripType;
  onChange: (value: TripType) => void;
}) {
  const menuId = useId();
  const [open, setOpen] = useState(false);

  return (
    <div className={`relative min-w-0 ${open ? "z-40" : ""}`}>
      <FieldTrigger
        variant="bar"
        label="Trip Type"
        value={TRIP_TYPES.find((type) => type.value === value)?.label ?? ""}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen(true)}
      >
        <ChevronDown
          className={`size-4 shrink-0 text-white transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </FieldTrigger>

      {open ? (
        <>
          <DismissOverlay onClose={() => setOpen(false)} label="Close trip types" />
          <div
            id={menuId}
            role="menu"
            className="absolute top-[calc(100%+0.5rem)] left-0 z-50 w-full min-w-44 rounded-lg bg-white py-1.5 shadow-lift ring-1 ring-ink/10"
            onKeyDown={(event) => {
              if (event.key === "Escape") setOpen(false);
            }}
          >
            {TRIP_TYPES.map((type) => (
              <button
                key={type.value}
                type="button"
                role="menuitemradio"
                aria-checked={type.value === value}
                autoFocus={type.value === value}
                onClick={() => {
                  onChange(type.value);
                  setOpen(false);
                }}
                className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm font-semibold text-ink transition hover:bg-paper focus-visible:bg-paper focus-visible:outline-none"
              >
                {type.label}
                {type.value === value ? (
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
  );
}
