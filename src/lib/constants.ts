import type { AppConfig, EnergyType } from "./types";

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

function envNumber(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return value !== undefined && Number.isFinite(parsed) ? parsed : fallback;
}

const env = (key: string) =>
  typeof process !== "undefined" ? process.env?.[key] : undefined;

export const DEFAULT_CONFIG: AppConfig = {
  tariffPeak: envNumber(env("NEXT_PUBLIC_TARIFF_PEAK"), TARIFFS.peakRate),
  tariffOffPeak: envNumber(env("NEXT_PUBLIC_TARIFF_OFF_PEAK"), TARIFFS.offPeakRate),
  gasRate: envNumber(env("NEXT_PUBLIC_GAS_RATE"), 1.85),
  waterRate: envNumber(env("NEXT_PUBLIC_WATER_RATE"), 2.4),
  airRate: envNumber(env("NEXT_PUBLIC_AIR_RATE"), 0.12),
  peakHoursStart: "08:00",
  peakHoursEnd: "22:00",
  emissionFactors: {
    electricity: envNumber(env("NEXT_PUBLIC_GRID_EMISSION_FACTOR"), CARBON_FACTORS_KG_PER_UNIT.electricity),
    gas: CARBON_FACTORS_KG_PER_UNIT.gas,
    compressed_air: CARBON_FACTORS_KG_PER_UNIT.compressed_air,
    water: CARBON_FACTORS_KG_PER_UNIT.water,
  },
  unitsProducedToday: 4820,
  notifications: { email: true, inApp: true, smsThreshold: "critical" },
  retentionDays: envNumber(env("NEXT_PUBLIC_DATA_RETENTION_DAYS"), 365),
  escalationMinutes: 15,
  escalationTarget: "facility_manager",
};
