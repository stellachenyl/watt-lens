import { ANOMALY_THRESHOLD } from "./constants";
import type { Anomaly, HistoryPoint, Meter, Reading } from "./types";

export function trailingAverage(history: HistoryPoint[], windowSize = 168): number {
  if (history.length === 0) return 0;
  const window = history.slice(-windowSize);
  const sum = window.reduce((acc, p) => acc + p.value, 0);
  return sum / window.length;
}

export function detectAnomalies(
  meters: Meter[],
  readings: Reading[],
  history: Map<string, HistoryPoint[]>
): Anomaly[] {
  const anomalies: Anomaly[] = [];
  for (const reading of readings) {
    const meter = meters.find((m) => m.id === reading.meterId);
    if (!meter || !meter.online || reading.value <= 0) continue;
    const baseline = trailingAverage(history.get(meter.id) ?? []);
    if (baseline === 0) continue;
    const ratio = reading.value / baseline;
    if (ratio > ANOMALY_THRESHOLD) {
      anomalies.push({
        id: `${reading.meterId}-${reading.timestamp}`,
        meterId: meter.id,
        meterName: meter.name,
        energyType: meter.energyType,
        timestamp: reading.timestamp,
        value: reading.value,
        baseline,
        deviationPct: Math.round((ratio - 1) * 100),
        estimatedCause: estimateCauseFor(meter.energyType),
        level: ratio > 2 ? "critical" : "above_target",
        status: "active",
      });
    }
  }
  return anomalies;
}

function estimateCauseFor(energyType: Meter["energyType"]): string {
  switch (energyType) {
    case "electricity":
      return "Possible motor overload or idle equipment left running on shift changeover";
    case "gas":
      return "Suspected burner inefficiency or unmodulated firing during low-load period";
    case "compressed_air":
      return "Likely downstream leak or pressure regulator failure on distribution header";
    case "water":
      return "Probable cooling tower bleed valve stuck open or pipeline leak";
  }
}
