import type { Config } from "tailwindcss";

/** Brand color. Change `themeActive` only — inactive is derived from it. */
const themeActive = "#da0e29";
const themeInactive = `color-mix(in srgb, ${themeActive} 16%, #fff)`;

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        // Brand — change themeActive above only
        "theme-active": themeActive,
        "theme-inactive": themeInactive,
        // Neutrals used by shell + pages
        ink: {
          DEFAULT: "#10141c",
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
      animation: {
        "fade-up": "fade-up 0.7s ease-out both",
        "fade-up-delay": "fade-up 0.7s ease-out 0.12s both",
        "fade-up-delay-2": "fade-up 0.7s ease-out 0.24s both",
        drift: "drift 14s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
