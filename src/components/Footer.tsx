import { Plane } from "lucide-react";
import Link from "next/link";

const footerLinks = [
  {
    heading: "Explore",
    links: [
      { label: "Search Flights", href: "/#flight-search" },
      { label: "Popular Routes", href: "/#destinations" },
      { label: "Fare Calendar", href: "/" },
    ],
  },
  {
    heading: "Support",
    links: [
      { label: "Manage Booking", href: "/" },
      { label: "Cancellations", href: "/" },
      { label: "Help Center", href: "/" },
    ],
  },
  {
    heading: "Legal",
    links: [
      { label: "Privacy Policy", href: "/" },
      { label: "Terms of Service", href: "/" },
      { label: "Cookie Policy", href: "/" },
    ],
  },
];

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export function Footer() {
  return (
    <footer className="relative isolate overflow-hidden bg-theme-active text-white">
      {/* Shading sits on top of the brand color, so a theme change carries through */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute inset-0 bg-linear-to-b from-black/30 via-black/50 to-black/75" />
        <div className="absolute -top-32 -left-24 h-80 w-80 rounded-full bg-theme-active/60 blur-3xl" />
        <div className="absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-theme-active/50 blur-3xl" />
        <span className="absolute inset-x-0 -bottom-[0.22em] text-center font-display text-[clamp(5rem,22vw,18rem)] leading-none font-bold tracking-tight text-white/5 select-none">
          Flyway
        </span>
      </div>

      <div className="mx-auto max-w-[1440px] px-4 pt-14 pb-10 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-3 md:grid-cols-[2fr_1fr_1fr_1fr]">
          <div className="space-y-4 sm:col-span-3 md:col-span-1">
            <Link
              href="/"
              className={`inline-flex items-center gap-2.5 rounded-md ${focusRing}`}
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-md bg-white text-theme-active shadow-md">
                <Plane className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="font-display text-2xl font-bold tracking-tight">
                Flyway
              </span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-white/70">
              Thoughtful flight booking with clear fares, honest connections,
              and support that actually helps.
            </p>
          </div>

          {footerLinks.map((group) => (
            <div key={group.heading} className="space-y-4">
              <h3 className="text-xs font-bold tracking-[0.18em] uppercase">
                {group.heading}
                <span
                  aria-hidden="true"
                  className="mt-2 block h-0.5 w-8 rounded-full bg-white/60"
                />
              </h3>
              <ul className="space-y-2.5 text-sm">
                {group.links.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className={`inline-block rounded-md text-white/70 transition hover:translate-x-1 hover:text-white ${focusRing}`}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/15 pt-6 text-xs text-white/65 sm:flex-row">
          <p>© {new Date().getFullYear()} Flyway. All rights reserved.</p>
          <p>Crafted for clear, stress-free travel.</p>
        </div>
      </div>
    </footer>
  );
}
