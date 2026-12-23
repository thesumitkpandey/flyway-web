"use client";

import { ArrowRight, Menu, Plane, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

const navLinks = [
  { label: "Flights", href: "/" },
  { label: "Deals", href: "/" },
  { label: "Manage Booking", href: "/" },
  { label: "Support", href: "/" },
];

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <header
      className="sticky top-0 z-50 bg-theme-active text-white shadow-lg shadow-theme-active/25"
      onKeyDown={(event) => {
        if (event.key === "Escape") closeMenu();
      }}
    >
      {/* Shading sits on top of the brand color, so a theme change carries through */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute inset-0 bg-linear-to-r from-black/35 via-transparent to-black/20" />
        <div className="absolute -top-24 left-1/3 h-40 w-96 rounded-full bg-white/20 blur-3xl" />
        <div className="absolute inset-x-0 bottom-0 h-px bg-linear-to-r from-transparent via-white/60 to-transparent" />
      </div>

      <div className="relative mx-auto flex max-w-[1440px] items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          onClick={closeMenu}
          className={`group flex items-center gap-2.5 rounded-xl ${focusRing}`}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-theme-active shadow-md transition group-hover:scale-105 group-hover:-rotate-6">
            <Plane className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="font-display text-2xl font-bold tracking-tight">
            Flyway
          </span>
        </Link>

        <nav
          aria-label="Main"
          className="hidden items-center gap-1 rounded-full bg-white/10 p-1 text-sm font-medium ring-1 ring-white/20 backdrop-blur-md lg:flex"
        >
          {navLinks.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className={`rounded-full px-4 py-2 text-white/85 transition hover:bg-white hover:text-theme-active hover:shadow-sm ${focusRing}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/"
            className={`hidden rounded-full px-4 py-2 text-sm font-semibold transition hover:bg-white/15 lg:inline-flex ${focusRing}`}
          >
            Sign in
          </Link>
          <Link
            href="/"
            className={`group hidden items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-bold tracking-wider text-theme-active uppercase shadow-md transition hover:-translate-y-0.5 hover:shadow-xl sm:inline-flex ${focusRing}`}
          >
            Book a flight
            <ArrowRight
              className="h-4 w-4 transition group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className={`flex h-10 w-10 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/25 transition hover:bg-white/20 lg:hidden ${focusRing}`}
          >
            {menuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-menu"
          aria-label="Mobile"
          className="relative space-y-1 border-t border-white/20 px-4 py-4 lg:hidden"
        >
          {[...navLinks, { label: "Sign in", href: "/" }].map((item) => (
            <Link
              key={item.label}
              href={item.href}
              onClick={closeMenu}
              className={`block rounded-xl px-4 py-3 text-sm font-semibold transition hover:bg-white/15 ${focusRing}`}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/"
            onClick={closeMenu}
            className={`mt-2 flex items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-xs font-bold tracking-wider text-theme-active uppercase sm:hidden ${focusRing}`}
          >
            Book a flight
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </nav>
      )}
    </header>
  );
}
