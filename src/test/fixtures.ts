import type { Anomaly, HistoryPoint, Meter, Reading } from "@/lib/types";
import { round } from "@/lib/mockData";

export function makeMeter(overrides: Partial<Meter> = {}): Meter {
  return {
    id: "M-TST-001",
    name: "Test Meter",
    plantId: "plant-shah-alam",
    areaId: "area-stamping",
    lineId: null,
    energyType: "electricity",
    location: "Bay 1, Stamping Hall",
    ratedCapacity: 500,
    baselineRate: 100,
    online: true,
    ...overrides,
  };
}

export function makeReading(value: number, overrides: Partial<Reading> = {}): Reading {
  return {
    meterId: "M-TST-001",
    timestamp: 1_700_000_000_000,
    value,
    rate: round(value / 60, 3),
    ...overrides,
  };
}

export function flatHistory(points = 24, value = 100): HistoryPoint[] {
  const end = 1_700_000_000_000;
  return Array.from({ length: points }, (_, i) => ({
    timestamp: end - (points - i) * 3_600_000,
    value,
  }));
}

export function makeAnomaly(overrides: Partial<Anomaly> = {}): Anomaly {
  return {
    id: "M-TST-001-1700000000000",
    meterId: "M-TST-001",
    meterName: "Test Meter",
    energyType: "electricity",
    timestamp: 1_700_000_000_000,
    value: 250,
    baseline: 100,
    deviationPct: 150,
    estimatedCause: "Idle equipment left running on shift changeover",
    level: "critical",
    status: "active",
    ...overrides,
  };
}
