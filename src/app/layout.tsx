import type { Metadata } from "next";
import { Figtree, Syne } from "next/font/google";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { AntdProvider } from "@/components/providers/AntdProvider";
import "./globals.css";

const display = Syne({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const sans = Figtree({
  variable: "--font-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Flyway — Thoughtful flight booking",
  description:
    "Search and book flights with clear fares, honest connections, and support that can actually rebook you.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${display.variable} ${sans.variable} flex min-h-dvh flex-col overflow-x-clip`}
      >
        <AntdProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </AntdProvider>
      </body>
    </html>
  );
}
