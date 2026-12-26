"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import toast from "react-hot-toast";
import type { Traveller } from "@/components/search/TravelerPicker";
import { api, type ApiResponse } from "@/lib/api";
import { isoAfter } from "@/lib/date";
import {
  type CabinClass,
  type FlightSearchCriteria,
  toSearchParams,
  type TripType,
} from "@/lib/flightSearchParams";
import type { Airport } from "@/types/airports/airport";

export type FlightSearchFormOptions = {
  /** A previous search to fill the form with. */
  initialSearch?: FlightSearchCriteria | null;
  initialFrom?: string;
  initialTo?: string;
  initialDepart: string;
  initialReturn: string;
  minDate: string;
};

function placeholderAirport(code?: string): Airport | null {
  if (!code) return null;
  const normalized = code.trim().toUpperCase();
  if (!normalized) return null;
  return { iataCode: normalized, cityName: normalized, airportName: "Loading airport..." };
}

/** State and rules shared by the homepage form and the results page bar. */
export function useFlightSearchForm({
  initialSearch,
  initialFrom,
  initialTo,
  initialDepart,
  initialReturn,
  minDate,
}: FlightSearchFormOptions) {
  const router = useRouter();
  const [loading, startNavigation] = useTransition();
  const [tripType, setTripType] = useState<TripType>(
    initialSearch?.tripType ?? "one-way",
  );
  const [origin, setOrigin] = useState<Airport | null>(
    () => initialSearch?.origin ?? placeholderAirport(initialFrom),
  );
  const [destination, setDestination] = useState<Airport | null>(
    () => initialSearch?.destination ?? placeholderAirport(initialTo),
  );
  const [depart, setDepart] = useState(initialSearch?.depart ?? initialDepart);
  const [returnDate, setReturnDate] = useState(
    initialSearch?.returnDate ?? initialReturn,
  );
  const [travellers, setTravellers] = useState<Traveller[]>(
    initialSearch?.travellers ?? [{ id: "t-1", dob: "" }],
  );
  const [cabin, setCabin] = useState<CabinClass>(
    initialSearch?.cabin ?? "economy",
  );

  // A destination link changes the route while keeping the dates and travellers.
  const [linkedRoute, setLinkedRoute] = useState({ initialFrom, initialTo });
  if (
    linkedRoute.initialFrom !== initialFrom ||
    linkedRoute.initialTo !== initialTo
  ) {
    setLinkedRoute({ initialFrom, initialTo });
    setOrigin(placeholderAirport(initialFrom));
    setDestination(placeholderAirport(initialTo));
  }

  useEffect(() => {
    async function hydrateAirport(
      code: string | undefined,
      apply: (airport: Airport) => void,
    ) {
      if (!code || !code.trim()) return;
      try {
        const { data } = await api.get<ApiResponse<Airport>>(
          "/api/v1/airports/search",
          { params: { keyword: code } },
        );
        const airports = data.results ?? [];
        const match =
          airports.find(
            (airport) => airport.iataCode.toUpperCase() === code.toUpperCase(),
          ) ?? airports[0];
        if (match) apply(match);
      } catch {
        // Keep the code placeholder if the lookup misses.
      }
    }

    void hydrateAirport(initialFrom, setOrigin);
    void hydrateAirport(initialTo, setDestination);
  }, [initialFrom, initialTo]);

  function swapAirports() {
    setOrigin(destination);
    setDestination(origin);
  }

  function changeTripType(value: TripType) {
    setTripType(value);
    if (value === "round-trip" && !returnDate && depart) {
      setReturnDate(isoAfter(depart, 3));
    }
  }

  function changeDepart(value: string) {
    setDepart(value);
    if (returnDate && returnDate < value) {
      setReturnDate(isoAfter(value, 1));
    }
  }

  function changeReturn(value: string) {
    setReturnDate(value);
    setTripType("round-trip");
  }

  /** Returns false, after telling the traveller why, when something is missing. */
  function submit(): boolean {
    if (!origin) {
      toast.error("Choose a departure airport.");
      return false;
    }
    if (!destination) {
      toast.error("Choose a destination airport.");
      return false;
    }
    if (origin.iataCode === destination.iataCode) {
      toast.error("Choose two different cities for this trip.");
      return false;
    }
    if (!depart) {
      toast.error("Choose a departure date.");
      return false;
    }
    if (tripType === "round-trip" && (!returnDate || returnDate < depart)) {
      toast.error("Choose a return date on or after departure.");
      return false;
    }
    const missingIndex = travellers.findIndex((t) => !t.dob);
    if (missingIndex !== -1) {
      toast.error(`Enter date of birth for Traveller ${missingIndex + 1}.`);
      return false;
    }
    const futureIndex = travellers.findIndex((t) => t.dob > minDate);
    if (futureIndex !== -1) {
      toast.error(`Date of birth for Traveller ${futureIndex + 1} cannot be in the future.`);
      return false;
    }

    const params = toSearchParams({
      tripType,
      origin,
      destination,
      depart,
      returnDate,
      travellers,
      cabin,
    });
    startNavigation(() => router.push(`/flights?${params.toString()}`));
    return true;
  }

  const isComplete = Boolean(
    origin &&
      destination &&
      origin.iataCode !== destination.iataCode &&
      depart &&
      (tripType !== "round-trip" || (returnDate && returnDate >= depart)) &&
      travellers.length > 0 &&
      travellers.every((t) => t.dob && t.dob <= minDate),
  );

  return {
    tripType,
    origin,
    destination,
    depart,
    returnDate,
    travellers,
    cabin,
    loading,
    isComplete,
    setOrigin,
    setDestination,
    setTravellers,
    setCabin,
    swapAirports,
    changeTripType,
    changeDepart,
    changeReturn,
    submit,
  };
}
