import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["\"Space Grotesk\"", "sans-serif"],
        body: ["\"Work Sans\"", "sans-serif"],
      },
      colors: {
        brand: {
          DEFAULT: "#3ED6C5",
          dark: "#0F172A",
          accent: "#F97316",
        },
      },
      backgroundImage: {
        "grid-split":
          "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.08) 1px, transparent 0)",
      },
    },
  },
  plugins: [],
};

export default config;
