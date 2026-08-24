export type EnergyType = "electricity" | "gas" | "compressed_air" | "water";

export type AlertLevel = "normal" | "above_target" | "critical";

export interface Plant {
  id: string;
  name: string;
}

export interface Area {
  id: string;
  plantId: string;
  name: string;
}

export interface Line {
  id: string;
  areaId: string;
  name: string;
}

export interface Meter {
  id: string;
  name: string;
  plantId: string;
  areaId: string;
  lineId: string | null;
  energyType: EnergyType;
  location: string;
  ratedCapacity: number;
  baselineRate: number;
  online: boolean;
}

export interface Reading {
  meterId: string;
  timestamp: number;
  value: number;
  rate: number;
}

export interface Anomaly {
  id: string;
  meterId: string;
  meterName: string;
  energyType: EnergyType;
  timestamp: number;
  value: number;
  baseline: number;
  deviationPct: number;
  estimatedCause: string;
  level: AlertLevel;
}

export interface HistoryPoint {
  timestamp: number;
  value: number;
}

export interface CostBreakdownItem {
  energyType: EnergyType;
  consumption: number;
  unit: string;
  cost: number;
  budget: number;
}

export interface Kpis {
  totalConsumptionToday: number;
  costToday: number;
  energyIntensity: number;
  carbonEmittedKg: number;
}
