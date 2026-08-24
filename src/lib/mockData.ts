import type {
  Area,
  EnergyType,
  HistoryPoint,
  Line,
  Meter,
  Plant,
  Reading,
} from "./types";

export const PLANTS: Plant[] = [
  { id: "plant-shah-alam", name: "Shah Alam Plant 1" },
  { id: "plant-klang", name: "Klang Plant 2" },
];

const AREA_DEFS: Array<Omit<Area, "plantId">> = [
  { id: "area-stamping", name: "Stamping Hall" },
  { id: "area-assembly", name: "Assembly Hall" },
  { id: "area-compressor", name: "Compressor Room" },
  { id: "area-utilities", name: "Utilities & Treatment" },
];

const LINE_DEFS: Array<Omit<Line, "areaId">> = [
  { id: "line-s1", name: "Press Line S1" },
  { id: "line-a1", name: "Assembly Line A1" },
  { id: "line-a2", name: "Assembly Line A2" },
  { id: "line-c1", name: "Compressor Bank" },
  { id: "line-u1", name: "Utility Skid" },
];

interface MeterSeed {
  id: string;
  name: string;
  areaId: string;
  lineId: string | null;
  energyType: EnergyType;
  location: string;
  ratedCapacity: number;
  baselineRate: number;
}

const METER_SEEDS: MeterSeed[] = [
  { id: "M-EL-001", name: "Main Incomer TX-1", areaId: "area-stamping", lineId: null, energyType: "electricity", location: "MV Room", ratedCapacity: 2000, baselineRate: 840 },
  { id: "M-EL-002", name: "Press 400T #1", areaId: "area-stamping", lineId: "line-s1", energyType: "electricity", location: "Bay 3", ratedCapacity: 450, baselineRate: 210 },
  { id: "M-EL-003", name: "Press 250T #2", areaId: "area-stamping", lineId: "line-s1", energyType: "electricity", location: "Bay 4", ratedCapacity: 320, baselineRate: 145 },
  { id: "M-EL-004", name: "Decoiler Feed", areaId: "area-stamping", lineId: "line-s1", energyType: "electricity", location: "Bay 2", ratedCapacity: 90, baselineRate: 38 },
  { id: "M-EL-005", name: "Conveyor A1 Drive", areaId: "area-assembly", lineId: "line-a1", energyType: "electricity", location: "Line A1", ratedCapacity: 60, baselineRate: 24 },
  { id: "M-EL-006", name: "Robot Cell R1-R4", areaId: "area-assembly", lineId: "line-a1", energyType: "electricity", location: "Cell Row 1", ratedCapacity: 180, baselineRate: 96 },
  { id: "M-EL-007", name: "Torque Station Bank", areaId: "area-assembly", lineId: "line-a2", energyType: "electricity", location: "Line A2", ratedCapacity: 75, baselineRate: 31 },
  { id: "M-EL-008", name: "Test Bench Rig", areaId: "area-assembly", lineId: "line-a2", energyType: "electricity", location: "EOL Bay", ratedCapacity: 120, baselineRate: 52 },
  { id: "M-GA-001", name: "Gas Main Feed", areaId: "area-utilities", lineId: null, energyType: "gas", location: "Yard Manifold", ratedCapacity: 600, baselineRate: 240 },
  { id: "M-GA-002", name: "Paint Oven Burners", areaId: "area-assembly", lineId: "line-a1", energyType: "gas", location: "Paint Shop", ratedCapacity: 280, baselineRate: 118 },
  { id: "M-GA-003", name: "Boiler B-1", areaId: "area-utilities", lineId: "line-u1", energyType: "gas", location: "Boiler House", ratedCapacity: 220, baselineRate: 84 },
  { id: "M-GA-004", name: "Curing Furnace", areaId: "area-stamping", lineId: "line-s1", energyType: "gas", location: "Bay 6", ratedCapacity: 160, baselineRate: 62 },
  { id: "M-CA-001", name: "Compressor Comp-1", areaId: "area-compressor", lineId: "line-c1", energyType: "compressed_air", location: "Comp Room", ratedCapacity: 1400, baselineRate: 620 },
  { id: "M-CA-002", name: "Compressor Comp-2 (VSD)", areaId: "area-compressor", lineId: "line-c1", energyType: "compressed_air", location: "Comp Room", ratedCapacity: 1100, baselineRate: 430 },
  { id: "M-CA-003", name: "Air Dryer Loop", areaId: "area-compressor", lineId: "line-c1", energyType: "compressed_air", location: "Comp Room", ratedCapacity: 300, baselineRate: 96 },
  { id: "M-CA-004", name: "Pneumatic Press Assist", areaId: "area-stamping", lineId: "line-s1", energyType: "compressed_air", location: "Bay 3", ratedCapacity: 180, baselineRate: 58 },
  { id: "M-WA-001", name: "Water Main Intake", areaId: "area-utilities", lineId: null, energyType: "water", location: "Pump House", ratedCapacity: 480, baselineRate: 165 },
  { id: "M-WA-002", name: "Cooling Tower CT-1", areaId: "area-utilities", lineId: "line-u1", energyType: "water", location: "Roof Deck", ratedCapacity: 260, baselineRate: 88 },
  { id: "M-WA-003", name: "Pre-Treatment Wash", areaId: "area-assembly", lineId: "line-a1", energyType: "water", location: "Paint Shop", ratedCapacity: 190, baselineRate: 64 },
  { id: "M-WA-004", name: "Chiller Makeup Line", areaId: "area-utilities", lineId: "line-u1", energyType: "water", location: "Chiller Yard", ratedCapacity: 150, baselineRate: 47 },
];

export function buildMeterTree(): { plant: Plant; areas: Area[]; lines: Line[]; meters: Meter[] } {
  const plant = PLANTS[0] as Plant;
  const areas: Area[] = AREA_DEFS.map((a) => ({ ...a, plantId: plant.id }));
  const meters: Meter[] = METER_SEEDS.map((seed) => {
    const area = AREA_DEFS.find((a) => a.id === seed.areaId);
    return {
      ...seed,
      plantId: plant.id,
      location: `${seed.location}, ${area?.name ?? ""}`.trim(),
      online: true,
    };
  });
  const lines: Line[] = LINE_DEFS.map((l) => ({ ...l, areaId: l.id }));
  lines.forEach((line) => {
    if (line.id === "line-s1") line.areaId = "area-stamping";
    else if (line.id === "line-a1" || line.id === "line-a2") line.areaId = "area-assembly";
    else if (line.id === "line-c1") line.areaId = "area-compressor";
    else line.areaId = "area-utilities";
  });
  return { plant, areas, lines, meters };
}

export function getAreaName(areaId: string): string {
  return AREA_DEFS.find((a) => a.id === areaId)?.name ?? areaId;
}

export function getLineName(lineId: string | null): string | null {
  if (!lineId) return null;
  return LINE_DEFS.find((l) => l.id === lineId)?.name ?? lineId;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const HOUR_MS = 3600_000;

export function generateHistory(meters: Meter[], hours = 168): Map<string, HistoryPoint[]> {
  const now = Date.now();
  const history = new Map<string, HistoryPoint[]>();
  for (const meter of meters) {
    const rand = mulberry32(hashString(meter.id));
    const points: HistoryPoint[] = [];
    for (let h = hours; h > 0; h--) {
      const ts = now - h * HOUR_MS;
      points.push({
        timestamp: ts,
        value: meter.baselineRate * (0.85 + rand() * 0.3),
      });
    }
    history.set(meter.id, points);
  }
  return history;
}

export function generateReading(
  meter: Meter,
  trailingAvg: number,
  forceAnomaly = false
): Reading {
  const drift = 0.92 + Math.random() * 0.16;
  let value = trailingAvg * drift;
  if (forceAnomaly && meter.online) value *= 1.75 + Math.random() * 0.5;
  if (!meter.online) value = 0;
  return {
    meterId: meter.id,
    timestamp: Date.now(),
    value: round(value, 1),
    rate: round(value / 60, 3),
  };
}

export function estimateCause(meter: Meter): string {
  switch (meter.energyType) {
    case "electricity":
      return meter.lineId === "line-c1"
        ? "Probable compressor short-cycling — check pressure band settings"
        : "Possible motor overload or idle equipment left running on shift changeover";
    case "gas":
      return "Suspected burner inefficiency or unmodulated firing during low-load period";
    case "compressed_air":
      return "Likely downstream leak or pressure regulator failure on distribution header";
    case "water":
      return "Probable cooling tower bleed valve stuck open or pipeline leak";
  }
}

export function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function round(n: number, dp: number): number {
  const f = 10 ** dp;
  return Math.round(n * f) / f;
}
