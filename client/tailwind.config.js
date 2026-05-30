/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef7ff",
          100: "#d9ecff",
          200: "#bcdeff",
          300: "#8ecaff",
          400: "#59adff",
          500: "#3389fc",
          600: "#1d6af1",
          700: "#1554de",
          800: "#1845b4",
          900: "#193d8d",
          950: "#142756",
        },
        slate: {
          850: "#1a2234",
          950: "#0f1419",
        },
      },
      fontFamily: {
        sans: ["DM Sans", "system-ui", "sans-serif"],
        display: ["Outfit", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 4px 24px -4px rgba(15, 20, 25, 0.08)",
        glow: "0 0 40px -10px rgba(51, 137, 252, 0.35)",
      },
    },
  },
  plugins: [],
};
