import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        background: "#f8fafc",
        foreground: "#020617",
        primary: {
          DEFAULT: "#0f766e",
          foreground: "#ecfeff"
        },
        muted: {
          DEFAULT: "#e2e8f0",
          foreground: "#475569"
        },
        assistant: "#e0f2fe",
        refusal: "#fee2e2",
        user: "#dcfce7"
      },
      borderRadius: {
        lg: "0.5rem",
        md: "0.375rem",
        sm: "0.25rem"
      }
    }
  },
  plugins: []
};

export default config;

