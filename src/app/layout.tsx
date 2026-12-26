import type { Metadata } from "next";
import { Figtree, Syne } from "next/font/google";
import { Toaster } from "react-hot-toast";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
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
        <Header />
        <main className="w-full flex-1">{children}</main>
        <Footer />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              borderRadius: "6px",
              background: "#10141c",
              color: "#ffffff",
              fontSize: "14px",
              fontWeight: 500,
            },
            error: {
              iconTheme: {
                primary: "#da0e29",
                secondary: "#ffffff",
              },
            },
          }}
        />
      </body>
    </html>
  );
}
