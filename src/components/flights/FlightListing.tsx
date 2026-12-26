"use client";

import axios from "axios";
import { CloudOff, Plane, RotateCw } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { api, type ApiErrorBody, type ApiResponse } from "@/lib/api";
import { toItineraries } from "@/lib/flightResults";
import {
  type FlightSearchCriteria,
  toSearchParams,
  toSearchRequest,
} from "@/lib/flightSearchParams";
import type { FlightOffer } from "@/types/flights/search";
import { DateStrip } from "./DateStrip";
import { FlightResults } from "./FlightResults";
import { ResultsMessage } from "./ResultsMessage";
import { ResultsSearchBar } from "./ResultsSearchBar";
import { ResultsSkeleton } from "./ResultsSkeleton";

const FALLBACK_ERROR =
  "Flights could not be loaded. Check your dates and cities, then try again.";

type Outcome = {
  requestKey: string;
  offers: FlightOffer[];
  error: string | null;
};

function searchErrorMessage(caught: unknown): string {
  const message = axios.isAxiosError<ApiErrorBody>(caught)
    ? caught.response?.data?.errorMessage
    : undefined;
  // Supplier failures arrive as raw JSON, which is no use to a traveller.
  if (!message || message.startsWith("Duffel API error")) return FALLBACK_ERROR;
  return message;
}

export function FlightListing({
  search,
  minDate,
  defaultDepart,
  defaultReturn,
}: {
  search: FlightSearchCriteria | null;
  minDate: string;
  defaultDepart: string;
  defaultReturn: string;
}) {
  const [reloadCount, setReloadCount] = useState(0);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const searchKey = search ? toSearchParams(search).toString() : "";
  const requestKey = `${searchKey}#${reloadCount}`;

  useEffect(() => {
    if (!search) return;
    const controller = new AbortController();

    async function load(request: ReturnType<typeof toSearchRequest>) {
      try {
        const { data } = await api.post<ApiResponse<FlightOffer>>(
          "/api/v1/flights",
          request,
          { signal: controller.signal },
        );
        setOutcome({ requestKey, offers: data.results ?? [], error: null });
      } catch (caught) {
        if (axios.isCancel(caught)) return;
        setOutcome({
          requestKey,
          offers: [],
          error: searchErrorMessage(caught),
        });
      }
    }

    void load(toSearchRequest(search));
    return () => controller.abort();
  }, [search, requestKey]);

  const current = outcome?.requestKey === requestKey ? outcome : null;

  function renderResults() {
    if (!search) {
      return (
        <ResultsMessage
          icon={Plane}
          title="Where to next?"
          body="Pick your cities, dates and travellers above to see live fares."
        />
      );
    }

    if (!current) return <ResultsSkeleton />;

    if (current.error) {
      return (
        <ResultsMessage
          icon={CloudOff}
          title="We couldn’t load these flights"
          body={current.error}
          action={
            <button
              type="button"
              className="btn-block"
              onClick={() => setReloadCount((count) => count + 1)}
            >
              <RotateCw className="size-4" aria-hidden="true" />
              Try again
            </button>
          }
        />
      );
    }

    if (current.offers.length === 0) {
      return (
        <div className="space-y-3">
          <DateStrip key={requestKey} search={search} minDate={minDate} />
          <ResultsMessage
            icon={Plane}
            title="No flights on these dates"
            body={`We found nothing from ${search.origin.cityName} to ${search.destination.cityName}. Try a nearby date above, or another airport.`}
          />
        </div>
      );
    }

    return (
      <FlightResults
        key={requestKey}
        itineraries={toItineraries(current.offers)}
        search={search}
        minDate={minDate}
      />
    );
  }

  return (
    <div className="bg-paper">
      <div className="relative isolate h-[68px] overflow-hidden">
        <Image
          src="/images/hero/wing.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-top"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-ink/55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_70%_120%_at_15%_0%,rgba(218,14,41,0.38),transparent_60%)]"
        />
      </div>
      <section className="sticky top-0 isolate z-30 shadow-[0_8px_24px_-12px_rgba(16,20,28,0.28)]">
        <div className="absolute inset-0 overflow-hidden">
          <Image
            src="/images/hero/wing.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-[center_38%]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-linear-to-b from-ink/60 via-ink/35 to-paper"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(ellipse_70%_80%_at_15%_0%,rgba(218,14,41,0.38),transparent_58%)]"
          />
        </div>
        <div className="relative mx-auto max-w-[1440px] px-4 pt-6 pb-6 sm:px-6 lg:px-8 lg:pt-8">
          <ResultsSearchBar
            key={searchKey || "empty"}
            initialSearch={search}
            initialDepart={defaultDepart}
            initialReturn={defaultReturn}
            minDate={minDate}
          />
        </div>
      </section>

      <div className="rounded-t-3xl bg-white">
        <div className="mx-auto max-w-[1440px] px-4 pt-5 pb-16 sm:px-6 lg:px-8">
          {renderResults()}
        </div>
      </div>
    </div>
  );
}
