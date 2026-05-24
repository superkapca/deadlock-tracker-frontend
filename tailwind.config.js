/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{vue,js}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Space Grotesk"', "Inter", "system-ui", "sans-serif"],
      },
      colors: {
        background: "#0f0f12",
        surface: "#131316",
        "surface-low": "#1b1b1e",
        "surface-mid": "#1f1f22",
        "surface-high": "#2a2a2d",
        "surface-bright": "#353438",
        border: "#2d2d35",
        outline: "#514532",
        primary: "#ffb800",
        "primary-soft": "#ffdca1",
        text: "#e4e1e6",
        muted: "#d5c4ab",
        success: "#47d18c",
        danger: "#ff6b6b",
        info: "#8ab4ff",
      },
      boxShadow: {
        block: "3px 3px 0 #514532",
      },
      borderRadius: {
        DEFAULT: "4px",
      },
    },
  },
  plugins: [],
};
