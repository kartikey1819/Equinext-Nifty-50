import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Equinext brand palette
        brand: {
          50: "#eef6ff",
          100: "#d9eaff",
          200: "#bcd9ff",
          300: "#8ec1ff",
          400: "#599fff",
          500: "#3379f6",
          600: "#1f59e4",
          700: "#1a47c4",
          800: "#1b3c9f",
          900: "#1c377d",
          950: "#15234c",
        },
        accent: {
          DEFAULT: "#10b981",
          dark: "#059669",
        },
        ink: {
          DEFAULT: "#0b1530",
          soft: "#374151",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 3px rgba(16,24,40,0.06), 0 8px 24px rgba(16,24,40,0.06)",
      },
    },
  },
  plugins: [],
};

export default config;
