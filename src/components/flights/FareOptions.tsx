"use client";

import { ConfigProvider, Modal } from "antd";
import { CalendarDays, CalendarSync, Clock, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { api, type ApiResponse } from "@/lib/api";
import { formatClock, formatDisplayDate } from "@/lib/date";
import { formatMoney, type Itinerary } from "@/lib/flightResults";
import type { ConditionDetail, FlightDetails } from "@/types/flights/details";
import type { FlightOffer } from "@/types/flights/search";
import { AirlineLogo } from "./AirlineLogo";

/** Every fare shown costs one supplier lookup, so long lists load in steps. */
const FARES_PER_STEP = 4;

const THEME = {
  token: {
    colorPrimary: "#da0e29",
    borderRadiusLG: 12,
    fontFamily: "var(--font-sans)",
  },
};

function conditionText(
  condition: ConditionDetail | null | undefined,
  notAllowed: string,
): string {
  if (condition?.allowed === false) return notAllowed;
  if (!condition?.allowed) return "Not specified by airline";
  if (!condition.penaltyAmount || !condition.penaltyCurrency) {
    return "Allowed, fee not specified";
  }
  const fee = Number(condition.penaltyAmount);
  return fee === 0
    ? "Free"
    : `${formatMoney(fee, condition.penaltyCurrency)} fee`;
}

function FareCard({ offer, lowest }: { offer: FlightOffer; lowest: boolean }) {
  const [details, setDetails] = useState<FlightDetails | "error" | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    api
      .get<ApiResponse<FlightDetails>>(`/api/v1/flights/${offer.offerId}`, {
        signal: controller.signal,
      })
      .then(({ data }) => setDetails(data.results?.[0] ?? "error"))
      .catch(() => {
        if (!controller.signal.aborted) setDetails("error");
      });
    return () => controller.abort();
  }, [offer.offerId]);

  const loaded = details !== null && details !== "error" ? details : null;
  const names = [
    ...new Set(loaded?.slices.map((slice) => slice.fareBrandName).filter(Boolean)),
  ];

  const rows = [
    {
      icon: RotateCcw,
      label: "Cancellation",
      text: conditionText(
        loaded?.conditions?.refundBeforeDeparture,
        "Non refundable",
      ),
    },
    {
      icon: CalendarSync,
      label: "Date change",
      text: conditionText(
        loaded?.conditions?.changeBeforeDeparture,
        "Non changeable",
      ),
    },
  ];

  return (
    <li
      aria-busy={details === null}
      className={`relative rounded-xl border bg-white ${lowest ? "border-theme-active" : "border-ink/12"}`}
    >
      {lowest ? (
        <span className="absolute -top-2.5 left-4 rounded-full bg-theme-active px-2.5 py-0.5 text-[11px] font-bold text-white">
          Lowest fare
        </span>
      ) : null}
      <div className="p-4">
        <p className="text-xl font-extrabold text-ink">
          {formatMoney(Number(offer.totalAmount), offer.totalCurrency)}
        </p>
        {details === null ? (
          <span className="mt-1.5 block h-4 w-24 animate-pulse rounded bg-ink/8" />
        ) : (
          <p className="text-sm font-medium text-ink-soft">
            {names.join(" / ") || "Standard fare"}
          </p>
        )}
      </div>
      {details === "error" ? (
        <p className="border-t border-ink/10 p-4 text-sm text-ink-soft">
          Rules for this fare couldn’t be loaded. It may have expired, so search
          again for current fares.
        </p>
      ) : (
        rows.map(({ icon: Icon, label, text }) => (
          <div key={label} className="flex gap-3 border-t border-ink/10 p-4">
            <Icon
              className="mt-0.5 size-4 shrink-0 text-theme-active"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <p className="text-xs text-ink-soft">{label}</p>
              {loaded ? (
                <p className="text-sm font-semibold text-ink">{text}</p>
              ) : (
                <span className="mt-1 block h-4 w-20 animate-pulse rounded bg-ink/8" />
              )}
            </div>
          </div>
        ))
      )}
    </li>
  );
}

export function FareOptions({
  open,
  itinerary,
  onClose,
}: {
  open: boolean;
  itinerary: Itinerary;
  onClose: () => void;
}) {
  const [visible, setVisible] = useState(FARES_PER_STEP);
  const { offer, fares } = itinerary;
  const remaining = fares.length - visible;

  return (
    <ConfigProvider theme={THEME}>
      <Modal
        open={open}
        onCancel={onClose}
        footer={null}
        width={960}
        centered
        destroyOnHidden
        title={
          <span className="text-lg font-bold text-ink">Fare Options</span>
        }
      >
        <div className="flex items-center gap-4 rounded-xl bg-paper p-4">
          <AirlineLogo src={offer.airlineLogo} className="size-11" />
          <div className="space-y-2">
            {offer.slices.map((slice) => (
              <div key={`${slice.origin}-${slice.departureTime}`}>
                <p className="text-sm font-bold text-ink">
                  {slice.origin} → {slice.destination}
                  <span className="ml-2 font-medium text-ink-soft">
                    {slice.flightNumber}
                  </span>
                </p>
                <p className="flex flex-wrap items-center gap-x-3 text-sm text-ink">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="size-3.5" aria-hidden="true" />
                    {formatDisplayDate(slice.departureTime)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="size-3.5" aria-hidden="true" />
                    {formatClock(slice.departureTime)} –{" "}
                    {formatClock(slice.arrivalTime)}
                  </span>
                </p>
              </div>
            ))}
          </div>
        </div>

        <ul className="mt-6 grid gap-x-3 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
          {fares.slice(0, visible).map((fare, index) => (
            <FareCard key={fare.offerId} offer={fare} lowest={index === 0} />
          ))}
        </ul>

        {remaining > 0 ? (
          <div className="mt-5 text-center">
            <button
              type="button"
              onClick={() => setVisible((count) => count + FARES_PER_STEP)}
              className="rounded-lg px-5 py-2.5 text-sm font-semibold text-theme-active ring-1 ring-theme-active/40 transition hover:bg-theme-inactive focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-theme-active"
            >
              Show {Math.min(remaining, FARES_PER_STEP)} more{" "}
              {remaining === 1 ? "fare" : "fares"}
            </button>
          </div>
        ) : null}

        <p className="mt-5 text-xs leading-5 text-ink-soft">
          Prices are for all travellers. Fees apply before departure and are set
          by the airline.
        </p>
      </Modal>
    </ConfigProvider>
  );
}
