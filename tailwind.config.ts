import type { Config } from "tailwindcss";
import forms from "@tailwindcss/forms";

const config: Config = {
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/store/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        dock: {
          bg: "#080b10",
          panel: "#101722",
          panelSoft: "#141d2a",
          line: "#253245",
          cyan: "#61f4ff",
          green: "#7cffb2",
          amber: "#ffd166",
          pink: "#ff6fae"
        }
      },
      boxShadow: {
        glow: "0 0 32px rgba(97, 244, 255, 0.14)",
        amber: "0 0 24px rgba(255, 209, 102, 0.16)"
      },
      fontFamily: {
        pixel: ["var(--font-pixel)", "monospace"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"]
      }
    }
  },
  plugins: [forms]
};

export default config;
