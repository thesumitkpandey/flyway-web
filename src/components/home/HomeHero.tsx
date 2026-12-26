import Image from "next/image";
import { Plane } from "lucide-react";
import { FlightSearch } from "@/components/FlightSearch";

export function HomeHero({
  initialFrom,
  initialTo,
  initialDepart,
  initialReturn,
  minDate,
}: {
  initialFrom?: string;
  initialTo?: string;
  initialDepart: string;
  initialReturn: string;
  minDate: string;
}) {
  return (
    <section className="relative isolate z-10">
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
          className="absolute inset-0 bg-linear-to-b from-ink/55 via-ink/35 to-paper"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_70%_80%_at_15%_0%,rgba(218,14,41,0.38),transparent_58%)]"
        />
      </div>

      <div className="relative mx-auto max-w-[1440px] px-4 pt-24 pb-8 sm:px-6 sm:pt-28 lg:px-8 lg:pt-32">
        <div className="max-w-2xl animate-fade-up text-white">
          <p className="inline-flex items-center gap-2 rounded-md bg-white/12 px-3 py-1 text-[11px] font-bold tracking-[0.18em] uppercase ring-1 ring-white/20 backdrop-blur-sm">
            <Plane className="size-3.5" aria-hidden="true" />
            Flyway air travel
          </p>
          <h1 className="mt-4 font-display text-4xl leading-[1.05] font-semibold tracking-tight sm:text-5xl lg:text-[3.4rem]">
            Search the flight.
            <span className="block text-white/80">Keep the day.</span>
          </h1>
          <p className="mt-3 max-w-xl text-base leading-7 text-white/80 sm:text-lg">
            Compare live fares, pick a city you actually want to land in, and
            book with the details shown up front.
          </p>
        </div>

        <div className="mt-6 animate-fade-up-delay lg:mt-8">
          <FlightSearch
            initialFrom={initialFrom}
            initialTo={initialTo}
            initialDepart={initialDepart}
            initialReturn={initialReturn}
            minDate={minDate}
          />
        </div>
      </div>
    </section>
  );
}
