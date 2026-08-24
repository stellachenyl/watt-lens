import { describe, expect, it } from "vitest";
import { detectAnomalies, trailingAverage } from "@/lib/anomaly";
import { ANOMALY_THRESHOLD } from "@/lib/constants";
import { makeMeter } from "@/test/fixtures";
import type { HistoryPoint, Reading } from "@/lib/types";

function historyOf(value: number, points = 168): HistoryPoint[] {
  return Array.from({ length: points }, (_, i) => ({ timestamp: i * 1000, value }));
}

function readingOf(meterId: string, value: number): Reading {
  return { meterId, timestamp: 1_700_000_000_000, value, rate: value / 60 };
}

describe("trailingAverage", () => {
  it("returns 0 for empty history instead of NaN", () => {
    expect(trailingAverage([])).toBe(0);
  });

  it("averages all values in the window", () => {
    expect(trailingAverage([historyOf(10, 3)[0]!, historyOf(20, 1)[0]!, historyOf(30, 1)[0]!])).toBe(20);
  });

  it("only considers the last windowSize entries", () => {
    const history = [...historyOf(1000, 10), ...historyOf(100, 5)];
    expect(trailingAverage(history, 5)).toBe(100);
    expect(trailingAverage(history, 15)).toBe((1000 * 10 + 100 * 5) / 15);
  });
});

describe("detectAnomalies", () => {
  const meter = makeMeter({ id: "M-EL-001" });

  function context(reading: Reading, baselineValue = 100) {
    const meters = [meter];
    const history = new Map<string, HistoryPoint[]>([["M-EL-001", historyOf(baselineValue)]]);
    return detectAnomalies(meters, [reading], history);
  }

  it("does not flag a reading exactly at the 150% threshold (strictly-greater rule)", () => {
    expect(context(readingOf("M-EL-001", 150))).toHaveLength(0);
  });

  it("flags a reading just above 150% as above_target with rounded deviation", () => {
    const anomalies = context(readingOf("M-EL-001", 151));
    expect(anomalies).toHaveLength(1);
    const anomaly = anomalies[0]!;
    expect(anomaly.level).toBe("above_target");
    expect(anomaly.deviationPct).toBe(51);
    expect(anomaly.baseline).toBeCloseTo(100, 5);
  });

  it("escalates to critical when deviation exceeds 100% (ratio > 2)", () => {
    const anomalies = context(readingOf("M-EL-001", 201));
    expect(anomalies[0]!.level).toBe("critical");
  });

  it("respects the configured threshold constant", () => {
    expect(ANOMALY_THRESHOLD).toBe(1.5);
    expect(context(readingOf("M-EL-001", 100 * ANOMALY_THRESHOLD + 1))).toHaveLength(1);
  });

  it("ignores offline meters regardless of reading magnitude", () => {
    const offline = makeMeter({ id: "M-OFF-001", online: false });
    const anomalies = detectAnomalies(
      [offline],
      [readingOf("M-OFF-001", 99999)],
      new Map([["M-OFF-001", historyOf(100)]])
    );
    expect(anomalies).toHaveLength(0);
  });

  it("ignores zero and negative readings", () => {
    expect(context(readingOf("M-EL-001", 0))).toHaveLength(0);
    expect(context(readingOf("M-EL-001", -50))).toHaveLength(0);
  });

  it("ignores readings for unknown meters", () => {
    const anomalies = context(readingOf("M-GHOST-009", 500));
    expect(anomalies).toHaveLength(0);
  });

  it("skips detection when trailing baseline is zero (avoids divide-by-zero false positives)", () => {
    const anomalies = context(readingOf("M-EL-001", 500), 0);
    expect(anomalies).toHaveLength(0);
  });

  it("carries the estimated cause and meter identity through to the alert", () => {
    const anomaly = context(readingOf("M-EL-001", 300))[0]!;
    expect(anomaly.meterName).toBe(meter.name);
    expect(anomaly.energyType).toBe("electricity");
    expect(anomaly.estimatedCause.length).toBeGreaterThan(10);
  });

  it("produces unique ids per meter and timestamp", () => {
    const anomalies = context(readingOf("M-EL-001", 300));
    const otherTimestamp: Reading = { ...readingOf("M-EL-001", 300), timestamp: 1_700_000_000_001 };
    const second = context(otherTimestamp);
    expect(anomalies[0]!.id).not.toBe(second[0]!.id);
  });
});
