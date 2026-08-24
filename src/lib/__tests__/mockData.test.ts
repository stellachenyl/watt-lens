import { describe, expect, it } from "vitest";
import {
  buildMeterTree,
  generateHistory,
  generateReading,
  hashString,
  round,
} from "@/lib/mockData";
import { trailingAverage } from "@/lib/anomaly";
import { makeMeter } from "@/test/fixtures";

describe("buildMeterTree", () => {
  const tree = buildMeterTree();

  it("exposes the Shah Alam plant with 4 areas and 20 meters", () => {
    expect(tree.plant.id).toBe("plant-shah-alam");
    expect(tree.areas).toHaveLength(4);
    expect(tree.meters).toHaveLength(20);
  });

  it("assigns every meter to a known area", () => {
    const areaIds = new Set(tree.areas.map((a) => a.id));
    for (const meter of tree.meters) {
      expect(areaIds.has(meter.areaId)).toBe(true);
      expect(meter.name.length).toBeGreaterThan(0);
      expect(meter.location.length).toBeGreaterThan(0);
    }
  });

  it("resolves every line to a real area (not its own id placeholder)", () => {
    const areaIds = new Set(tree.areas.map((a) => a.id));
    expect(tree.lines).toHaveLength(5);
    for (const line of tree.lines) {
      expect(line.areaId).not.toBe(line.id);
      expect(areaIds.has(line.areaId)).toBe(true);
    }
  });

  it("covers all four energy types with at least one meter each", () => {
    const types = new Set(tree.meters.map((m) => m.energyType));
    expect(types).toEqual(new Set(["electricity", "gas", "compressed_air", "water"]));
  });

  it("uses unique meter ids (metering contract)", () => {
    const ids = tree.meters.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("is a pure factory: successive calls return independent structures", () => {
    const other = buildMeterTree();
    expect(other.meters).not.toBe(tree.meters);
    expect(other.lines[0]).not.toBe(tree.lines[0]);
    expect(other.meters.map((m) => m.id)).toEqual(tree.meters.map((m) => m.id));
  });
});

describe("generateHistory", () => {
  const meters = buildMeterTree().meters;

  it("generates exactly `hours` points per meter", () => {
    const history = generateHistory(meters.slice(0, 3), 48);
    for (const points of Array.from(history.values())) {
      expect(points).toHaveLength(48);
    }
  });

  it("stays within ±15% of the baseline rate", () => {
    const history = generateHistory(meters, 168);
    for (const meter of meters) {
      for (const point of history.get(meter.id)!) {
        expect(point.value).toBeGreaterThanOrEqual(meter.baselineRate * 0.85 - 1e-9);
        expect(point.value).toBeLessThanOrEqual(meter.baselineRate * 1.15 + 1e-9);
      }
    }
  });

  it("is deterministic per meter id (stable baselines across reloads)", () => {
    const a = generateHistory(meters.slice(0, 2), 24);
    const b = generateHistory(meters.slice(0, 2), 24);
    expect(a.get("M-EL-001")).toEqual(b.get("M-EL-001"));
  });

  it("produces ascending timestamps ending before now", () => {
    const [first, second] = generateHistory(meters.slice(0, 1), 10).get("M-EL-001")!;
    expect(second!.timestamp).toBeGreaterThan(first!.timestamp);
    expect(second!.timestamp).toBeLessThan(Date.now());
  });
});

describe("generateReading", () => {
  const meter = makeMeter({ baselineRate: 100 });

  it("drifts within +8%/-8% of the trailing average", () => {
    for (let i = 0; i < 200; i++) {
      const reading = generateReading(meter, 100);
      expect(reading.value).toBeGreaterThanOrEqual(91.9);
      expect(reading.value).toBeLessThanOrEqual(108.1);
      expect(reading.rate).toBeCloseTo(reading.value / 60, 2);
    }
  });

  it("reports zero consumption for offline meters", () => {
    const offline = makeMeter({ online: false });
    const reading = generateReading(offline, 100, true);
    expect(reading.value).toBe(0);
    expect(reading.rate).toBe(0);
  });

  it("forces an anomaly beyond the detection threshold when requested", () => {
    for (let i = 0; i < 50; i++) {
      const reading = generateReading(meter, 100, true);
      expect(reading.value / 100).toBeGreaterThan(1.6);
      expect(reading.value / 100).toBeGreaterThan(1.5);
    }
  });

  it("never forces an anomaly on an offline meter", () => {
    const offline = makeMeter({ online: false });
    expect(generateReading(offline, 100, true).value).toBe(0);
  });
});

describe("round", () => {
  it("rounds to the requested precision", () => {
    expect(round(123.456, 2)).toBe(123.46);
    expect(round(3.14159, 3)).toBe(3.142);
    expect(round(1.005, 1)).toBe(1);
  });
});

describe("hashString", () => {
  it("is deterministic", () => {
    expect(hashString("M-EL-001")).toBe(hashString("M-EL-001"));
  });

  it("distinguishes different inputs", () => {
    expect(hashString("a")).not.toBe(hashString("b"));
  });
});
