import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        base: "#0F172A",
        surface: "#1E293B",
        surfaceHover: "#263449",
        line: "#334155",
        muted: "#94A3B8",
        electricity: "#F59E0B",
        gas: "#F97316",
        air: "#38BDF8",
        water: "#3B82F6",
        normal: "#10B981",
        warning: "#F59E0B",
        critical: "#EF4444",
        accent: "#10B981",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains)", "ui-monospace", "monospace"],
      },
      boxShadow: {
        card: "0 1px 3px rgba(0,0,0,0.4)",
        glowAccent: "0 0 12px rgba(16,185,129,0.35)",
        glowCritical: "0 0 12px rgba(239,68,68,0.35)",
      },
    },
  },
  plugins: [],
};

export default config;
