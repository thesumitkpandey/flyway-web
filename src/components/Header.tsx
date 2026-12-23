import { ArrowRight, Plane } from "lucide-react";
import Link from "next/link";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export function Header() {
  return (
    <header className="sticky top-0 z-50 bg-theme-active text-white shadow-[0_10px_30px_-10px_rgba(0,0,0,0.35)]">
      {/* Shading sits on top of the brand color, so a theme change carries through */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute inset-0 bg-linear-to-r from-black/35 via-black/5 to-black/30" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_140%_at_25%_-40%,rgba(255,255,255,0.28),transparent_70%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:64px_100%]" />
        <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-white/35 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-px bg-linear-to-r from-transparent via-white/60 to-transparent" />
      </div>

      <div className="relative mx-auto flex max-w-[1440px] items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link
          href="/"
          className={`group flex items-center gap-3 rounded-[3px] pr-1 ${focusRing}`}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-[3px] bg-white text-theme-active shadow-[0_6px_16px_-4px_rgba(0,0,0,0.3)] ring-1 ring-white/80 transition duration-200 group-hover:scale-105">
            <Plane className="h-[18px] w-[18px]" aria-hidden="true" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-[22px] font-bold tracking-tight">
              Flyway
            </span>
            <span className="mt-0.5 text-[9px] font-semibold tracking-[0.26em] text-white/70 uppercase">
              Air Travel
            </span>
          </span>
        </Link>

        <Link
          href="/"
          className={`group inline-flex items-center gap-2 rounded-[3px] border border-white bg-white px-5 py-2.5 text-xs font-bold tracking-[0.12em] text-theme-active uppercase shadow-[0_6px_18px_-6px_rgba(0,0,0,0.4)] transition duration-200 hover:-translate-y-px hover:bg-white/95 hover:shadow-[0_10px_22px_-6px_rgba(0,0,0,0.45)] ${focusRing}`}
        >
          Sign in
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      </div>
    </header>
  );
}
