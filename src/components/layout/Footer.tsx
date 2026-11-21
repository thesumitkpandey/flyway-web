import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { FOOTER_COLUMNS } from "@/data/home";
import { Container } from "./Container";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="relative mt-auto overflow-hidden bg-sky-deep text-white" id="support">
      <div
        className="pointer-events-none absolute -top-32 right-[-10%] size-[28rem] rounded-full bg-theme-active/15 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -bottom-40 left-[-12%] size-[32rem] rounded-full bg-sky-mid blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-theme-active/50 to-transparent"
        aria-hidden
      />

      <Container className="relative grid gap-10 pt-14 pb-10 sm:grid-cols-2 lg:grid-cols-[1.45fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-6 text-sky-haze/80">
            Thoughtful flight booking — clear fares, honest connections, and
            support that can actually rebook you.
          </p>
          <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-theme-inactive/15 px-3 py-1.5 text-xs font-semibold text-theme-inactive ring-1 ring-theme-active/25">
            <span className="size-1.5 rounded-full bg-theme-active" aria-hidden />
            Live support · 24/7
          </div>
        </div>

        {FOOTER_COLUMNS.map((column) => (
          <div key={column.title}>
            <p className="text-xs font-semibold tracking-[0.16em] text-theme-inactive uppercase">
              {column.title}
            </p>
            <ul className="mt-4 space-y-2.5">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-1 text-sm text-sky-haze/85 transition hover:text-white"
                  >
                    {link.label}
                    <ArrowUpRight
                      className="size-3.5 opacity-0 transition group-hover:opacity-100"
                      aria-hidden
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Container>

      <div className="relative border-t border-sky-haze/10">
        <Container className="flex flex-col gap-2 py-5 text-xs text-sky-haze/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Flyway. All rights reserved.</p>
          <p className="flex items-center gap-2">
            <span className="size-1 rounded-full bg-theme-active" aria-hidden />
            Fares shown in INR · Subject to airline availability
          </p>
        </Container>
      </div>
    </footer>
  );
}
