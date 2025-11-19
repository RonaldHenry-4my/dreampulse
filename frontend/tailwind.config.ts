import type { Config } from "tailwindcss";

export default {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        nebula: {
          50: "#eef7ff",
          100: "#d9ecff",
          200: "#b9daff",
          300: "#8dc2ff",
          400: "#5aa2ff",
          500: "#2c7aff",
          600: "#1c58db",
          700: "#1a45ad",
          800: "#1a3d89",
          900: "#1b366f"
        }
      },
      boxShadow: {
        glass: "0 8px 32px 0 rgba(31, 38, 135, 0.25)"
      },
      backdropBlur: {
        xs: "2px"
      }
    }
  },
  plugins: []
} satisfies Config;



