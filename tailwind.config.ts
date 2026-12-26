import type { Config } from "tailwindcss";

/** Brand colors. Change `themeActive` / `themeDark` here — derived shades update automatically. */
const themeActive = "#da0e29";
const themeInactive = `color-mix(in srgb, ${themeActive} 16%, #fff)`;
const themeDark = "#10141c";
const themeDarkSoft = `color-mix(in srgb, ${themeDark} 10%, #fff)`;

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        // Brand — change themeActive / themeDark above only
        "theme-active": themeActive,
        "theme-inactive": themeInactive,
        "theme-dark": themeDark,
        "theme-dark-soft": themeDarkSoft,
        // Neutrals used by shell + pages
        ink: {
          DEFAULT: themeDark,
          soft: "#4a5160",
          faint: "#8b93a3",
        },
        paper: {
          DEFAULT: "#f6f4f1",
          elev: "#ffffff",
        },
        // Shell (navbar / footer)
        sky: {
          deep: "#0b1220",
          mid: "#1a2740",
          haze: "#c9d6e8",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        search:
          "0 24px 60px -20px rgba(16, 20, 28, 0.35), 0 8px 24px -12px rgba(218, 14, 41, 0.18)",
        lift: "0 18px 40px -24px rgba(16, 20, 28, 0.28)",
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(18px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        drift: {
          "0%, 100%": { transform: "translate3d(0, 0, 0)" },
          "50%": { transform: "translate3d(12px, -8px, 0)" },
        },
      },
      // "backwards", not "both": a transform left on the element would trap the
      // full-screen click-away overlays used by the search fields.
      animation: {
        "fade-up": "fade-up 0.7s ease-out backwards",
        "fade-up-delay": "fade-up 0.7s ease-out 0.12s backwards",
        "fade-up-delay-2": "fade-up 0.7s ease-out 0.24s backwards",
        drift: "drift 14s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
