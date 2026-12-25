import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

type Destination = {
  city: string;
  country: string;
  code: string;
  from: string;
  image: string;
  tag: string;
  span: "wide" | "normal";
};

const DESTINATIONS: Destination[] = [
  {
    city: "Dubai",
    country: "United Arab Emirates",
    code: "DXB",
    from: "DEL",
    image: "/images/destinations/dubai.jpg",
    tag: "Weekend favourite",
    span: "wide",
  },
  {
    city: "Singapore",
    country: "Singapore",
    code: "SIN",
    from: "BOM",
    image: "/images/destinations/singapore.jpg",
    tag: "City in a garden",
    span: "wide",
  },
  {
    city: "London",
    country: "United Kingdom",
    code: "LHR",
    from: "DEL",
    image: "/images/destinations/london.jpg",
    tag: "Non-stop favourite",
    span: "normal",
  },
  {
    city: "Bali",
    country: "Indonesia",
    code: "DPS",
    from: "BLR",
    image: "/images/destinations/bali.jpg",
    tag: "Island pause",
    span: "normal",
  },
  {
    city: "Tokyo",
    country: "Japan",
    code: "HND",
    from: "DEL",
    image: "/images/destinations/tokyo.jpg",
    tag: "Night lights",
    span: "normal",
  },
  {
    city: "Bangkok",
    country: "Thailand",
    code: "BKK",
    from: "CCU",
    image: "/images/destinations/bangkok.jpg",
    tag: "Short hop",
    span: "normal",
  },
];

export function PopularDestinations() {
  return (
    <section
      id="destinations"
      className="scroll-mt-24 px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-xl animate-fade-up">
            <p className="field-label">Popular destinations</p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Places people are flying this month
            </h2>
            <p className="mt-3 text-sm leading-6 text-ink-soft sm:text-base">
              Choose a city and Flyway will open the search with that route
              ready. Fares stay live, so the price you see is the one we just
              fetched.
            </p>
          </div>
          <Link
            href="/#flight-search"
            className="inline-flex items-center gap-1 self-start rounded-md bg-white px-4 py-2 text-sm font-semibold text-ink ring-1 ring-ink/10 transition hover:bg-theme-inactive hover:text-theme-active"
          >
            Start a search
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {DESTINATIONS.map((place, index) => (
            <Link
              key={place.code}
              href={`/?from=${place.from}&to=${place.code}#flight-search`}
              className={`group relative isolate min-h-64 overflow-hidden rounded-md shadow-lift ring-1 ring-ink/8 ${place.span === "wide" ? "sm:col-span-2 lg:min-h-80" : ""
                } ${index === 0 ? "animate-fade-up" : index < 3 ? "animate-fade-up-delay" : "animate-fade-up-delay-2"}`}
            >
              <Image
                src={place.image}
                alt={`${place.city}, ${place.country}`}
                fill
                sizes={
                  place.span === "wide"
                    ? "(min-width: 1024px) 50vw, 100vw"
                    : "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                }
                className="object-cover transition duration-500 group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-linear-to-t from-ink/85 via-ink/25 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 text-white">
                <div>
                  <span className="inline-flex rounded-md bg-white/14 px-2.5 py-1 text-[11px] font-bold tracking-[0.14em] uppercase ring-1 ring-white/20">
                    {place.tag}
                  </span>
                  <h3 className="mt-3 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                    {place.city}
                  </h3>
                  <p className="mt-1 text-sm text-white/75">
                    {place.country} · from {place.from}
                  </p>
                </div>
                <span className="grid size-10 shrink-0 place-items-center rounded-md bg-white text-theme-active transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
