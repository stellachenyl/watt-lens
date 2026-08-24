export type EnergyType = "electricity" | "gas" | "compressed_air" | "water";

export type AlertLevel = "normal" | "above_target" | "critical";

export type AnomalyStatus = "active" | "acknowledged" | "resolved";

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
  status: AnomalyStatus;
}

export interface AlertRule {
  id: string;
  name: string;
  meterId: string;
  energyType: EnergyType | "any";
  threshold: number;
  condition: "above" | "below";
  severity: "warning" | "critical";
  channel: "email" | "sms" | "in_app";
  enabled: boolean;
}

export interface AlertRecord {
  id: string;
  ruleName: string;
  meterName: string;
  timestamp: number;
  value: number;
  threshold: number;
  severity: "warning" | "critical";
  acknowledged: boolean;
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

export interface AppConfig {
  tariffPeak: number;
  tariffOffPeak: number;
  gasRate: number;
  waterRate: number;
  airRate: number;
  peakHoursStart: string;
  peakHoursEnd: string;
  emissionFactors: Record<EnergyType, number>;
  unitsProducedToday: number;
  notifications: {
    email: boolean;
    inApp: boolean;
    smsThreshold: "critical" | "warning";
  };
  retentionDays: number;
  escalationMinutes: number;
  escalationTarget: "facility_manager" | "energy_team" | "plant_head";
}

export interface Kpis {
  totalConsumptionToday: number;
  costToday: number;
  energyIntensity: number;
  carbonEmittedKg: number;
}
