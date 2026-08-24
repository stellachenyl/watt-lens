import type { EnergyType } from "./types";

export const ENERGY_COLORS: Record<EnergyType, string> = {
  electricity: "#F59E0B",
  gas: "#F97316",
  compressed_air: "#38BDF8",
  water: "#3B82F6",
};

export const ENERGY_LABELS: Record<EnergyType, string> = {
  electricity: "Electricity",
  gas: "Gas",
  compressed_air: "Compressed Air",
  water: "Water",
};

export const ENERGY_UNITS: Record<EnergyType, string> = {
  electricity: "kWh",
  gas: "m³",
  compressed_air: "m³",
  water: "m³",
};

export const TARIFFS = {
  peakRate: 0.52,
  offPeakRate: 0.34,
  currency: "RM",
} as const;

export const CARBON_FACTORS_KG_PER_UNIT: Record<EnergyType, number> = {
  electricity: 0.57,
  gas: 1.9,
  compressed_air: 0.13,
  water: 0.34,
};

export const ALERT_COLORS: Record<string, string> = {
  normal: "#10B981",
  above_target: "#F59E0B",
  critical: "#EF4444",
};

export const TICK_INTERVAL_MS = 5000;

export const ANOMALY_THRESHOLD = 1.5;

export const TREES_PER_TONNE_CO2 = 48;
