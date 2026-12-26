import { ArrowRight, Plane } from "lucide-react";
import Link from "next/link";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export function Header() {
  return (
    <header className="absolute inset-x-0 top-0 z-50 bg-transparent text-white">
      <div className="relative mx-auto flex max-w-[1440px] items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className={`group flex items-center gap-3 rounded-md pr-1 ${focusRing}`}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-theme-active text-white shadow-sm transition duration-200 group-hover:scale-105">
            <Plane className="h-[18px] w-[18px]" aria-hidden="true" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-[22px] font-bold tracking-tight">
              Flyway
            </span>
            <span className="mt-0.5 text-[9px] font-semibold tracking-[0.26em] text-white/75 uppercase">
              Air Travel
            </span>
          </span>
        </Link>

        <Link
          href="/"
          className={`group inline-flex items-center gap-2 rounded-md bg-theme-active px-5 py-2.5 text-xs font-bold tracking-[0.12em] text-white uppercase shadow-sm transition duration-200 hover:-translate-y-px hover:bg-theme-active/90 hover:shadow-md ${focusRing}`}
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
