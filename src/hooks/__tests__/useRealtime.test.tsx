import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { RealtimeProvider, useRealtime } from "@/hooks/useRealtime";
import { TICK_INTERVAL_MS } from "@/lib/constants";
import { trailingAverage } from "@/lib/anomaly";
import { cacheReadings } from "@/lib/idb";

vi.mock("@/lib/idb", () => ({
  cacheReadings: vi.fn(),
  loadReadings: vi.fn(),
}));

function makeWrapper() {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <RealtimeProvider>{children}</RealtimeProvider>;
  };
}

describe("RealtimeProvider", () => {
  let randomSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.mocked(cacheReadings).mockClear();
    randomSpy = vi.spyOn(Math, "random").mockReturnValue(0.5);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("seeds a reading for every online meter immediately on mount", () => {
    const { result } = renderHook(useRealtime, { wrapper: makeWrapper() });
    expect(result.current.readings.size).toBe(result.current.meters.length);
    expect(result.current.lastSync).toBeGreaterThan(0);
    for (const reading of Array.from(result.current.readings.values())) {
      expect(reading.value).toBeGreaterThan(0);
      expect(reading.timestamp).toBeGreaterThan(0);
    }
  });

  it("computes totalRate as the sum of current reading values", () => {
    const { result } = renderHook(useRealtime, { wrapper: makeWrapper() });
    const sum = Array.from(result.current.readings.values()).reduce((a, r) => a + r.value, 0);    expect(result.current.totalRate).toBeCloseTo(sum, 5);
  });

  it("produces no anomalies when readings stay within the drift band", () => {
    const { result } = renderHook(useRealtime, { wrapper: makeWrapper() });
    expect(result.current.anomalies).toHaveLength(0);
  });

  it("refreshes telemetry on each 5-second tick", () => {
    const { result } = renderHook(useRealtime, { wrapper: makeWrapper() });
    const firstSync = result.current.lastSync;

    act(() => {
      vi.advanceTimersByTime(TICK_INTERVAL_MS);
    });

    expect(result.current.lastSync).toBeGreaterThan(firstSync!);
    expect(result.current.readings.size).toBe(20);
  });

  it("accumulates monotonic daily totals seeded from midnight baselines", () => {
    const { result } = renderHook(useRealtime, { wrapper: makeWrapper() });
    expect(result.current.todayTotals.size).toBe(20);
    const initial = result.current.todayTotals.get("M-EL-001")!;
    expect(initial).toBeGreaterThanOrEqual(0);

    act(() => {
      vi.advanceTimersByTime(TICK_INTERVAL_MS);
    });

    const after = result.current.todayTotals.get("M-EL-001")!;
    expect(after).toBeGreaterThan(initial);

    const total = Array.from(result.current.todayTotals.values()).reduce((a, b) => a + b, 0);
    expect(total).toBeGreaterThan(0);
  });

  it("flags a forced spike above the threshold and classifies it critical", () => {
    const { result } = renderHook(useRealtime, { wrapper: makeWrapper() });
    let calls = 0;
    randomSpy.mockImplementation(() => {
      calls += 1;
      return calls === 2 ? 0.01 : 0.95;
    });

    act(() => {
      vi.advanceTimersByTime(TICK_INTERVAL_MS);
    });

    const anomalies = result.current.anomalies;
    expect(anomalies.length).toBeGreaterThanOrEqual(1);
    const first = anomalies[0]!;
    expect(first.meterId).toBe("M-EL-001");
    expect(first.level).toBe("critical");

    const baseline = trailingAverage(result.current.history.get(first.meterId) ?? []);
    expect(baseline).toBeGreaterThan(0);
    const spikedReading = result.current.readings.get(first.meterId)!;
    expect(spikedReading.value / baseline).toBeGreaterThan(2);

    expect(anomalies.every((a) => a.deviationPct > 50)).toBe(true);
  });

  it("debounces persistence: nothing before tick 12, one batch on tick 12", () => {
    const { result } = renderHook(useRealtime, { wrapper: makeWrapper() });

    act(() => {
      vi.advanceTimersByTime(TICK_INTERVAL_MS * 10);
    });
    expect(vi.mocked(cacheReadings)).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(TICK_INTERVAL_MS * 2);
    });
    expect(vi.mocked(cacheReadings)).toHaveBeenCalledTimes(1);
    const payload = vi.mocked(cacheReadings).mock.calls[0]![0];
    expect(payload).toHaveLength(20);
    for (const entry of payload) {
      expect(entry.meterId).toMatch(/^M-(EL|GA|CA|WA)-\d{3}$/);
    }

    act(() => {
      vi.advanceTimersByTime(TICK_INTERVAL_MS * 12);
    });
    expect(vi.mocked(cacheReadings)).toHaveBeenCalledTimes(2);
  });

  it("filters meters when an energy type is selected", () => {
    const { result } = renderHook(useRealtime, { wrapper: makeWrapper() });
    expect(result.current.filteredMeters).toHaveLength(20);

    act(() => {
      result.current.setEnergyFilter("water");
    });
    expect(result.current.filteredMeters).toHaveLength(4);
    expect(result.current.filteredMeters.every((m) => m.energyType === "water")).toBe(true);

    act(() => {
      result.current.setEnergyFilter("all");
    });
    expect(result.current.filteredMeters).toHaveLength(20);
  });

  it("allows switching the active plant", () => {
    const { result } = renderHook(useRealtime, { wrapper: makeWrapper() });
    expect(result.current.plantId).toBe("plant-shah-alam");
    act(() => {
      result.current.setPlantId("plant-klang");
    });
    expect(result.current.plantId).toBe("plant-klang");
  });
});
