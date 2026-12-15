import type { Config } from "tailwindcss";
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: { 50: "#eef3fa", 100: "#d5e1f1", 200: "#a9c0e0", 300: "#7097c7", 400: "#3f6ca6", 500: "#24508a", 600: "#1a3d6d", 700: "#132f56", 800: "#0d2242", 900: "#0a1a33", 950: "#06111f" },
        emerald: { 50: "#ecfdf5", 100: "#d1fae5", 200: "#a7f3d0", 300: "#6ee7b7", 400: "#34d399", 500: "#10b981", 600: "#059669", 700: "#047857", 800: "#065f46", 900: "#064e3b" },
        gold: { 50: "#fbf7e9", 100: "#f5ebc4", 200: "#ecd78a", 300: "#e0c056", 400: "#d4ab35", 500: "#c29424", 600: "#a2751c", 700: "#7f5819" },
      },
      fontFamily: { sans: ["Inter", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"] },
      boxShadow: { card: "0 1px 2px rgba(10,26,51,.06), 0 4px 16px rgba(10,26,51,.06)" },
    },
  },
  plugins: [],
} satisfies Config;
