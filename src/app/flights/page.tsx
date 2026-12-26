import type { Metadata } from "next";
import { connection } from "next/server";
import { FlightListing } from "@/components/flights/FlightListing";
import { isoAfter, todayIso } from "@/lib/date";
import {
  fromSearchParams,
  type RawSearchParams,
} from "@/lib/flightSearchParams";

export const metadata: Metadata = {
  title: "Flights — Flyway",
  description:
    "Compare live fares, then filter and sort the flights that suit you.",
};

export default async function FlightsPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  // Render per request so "today" is never fixed at build time.
  await connection();
  const params = await searchParams;
  const minDate = todayIso();
  const search = fromSearchParams(params);

  return (
    <FlightListing
      search={search}
      minDate={minDate}
      defaultDepart={isoAfter(minDate, 1)}
      defaultReturn={isoAfter(minDate, 5)}
    />
  );
}
