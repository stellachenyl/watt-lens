"use client";

import { ENERGY_COLORS, ENERGY_UNITS } from "@/lib/constants";
import type { Anomaly } from "@/lib/types";
import { formatDateTime, formatNumber } from "@/lib/format";

export interface AnomalyAlertProps {
  anomaly: Anomaly;
  unit?: string;
}

export function AnomalyAlert({ anomaly, unit }: AnomalyAlertProps) {
  const color = ENERGY_COLORS[anomaly.energyType];
  const isCritical = anomaly.level === "critical";
  const expectedLow = anomaly.baseline * 0.85;
  const expectedHigh = anomaly.baseline * 1.15;

  return (
    <article
      role="alert"
      className={`animate-slide-in-right rounded-lg border-l-4 bg-surface p-4 shadow-card ${
        isCritical ? "border-y-0 border-r-0 border-critical/60 pulse-border-critical" : "border-y-0 border-r-0 border-warning/60 pulse-border-warning"
      }`}
    >
      <header className="mb-2 flex items-center gap-2">
        <span
          role="img"
          aria-label={isCritical ? "Critical severity" : "Warning severity"}
          className={`flex h-6 w-6 items-center justify-center rounded text-sm font-bold ${
            isCritical ? "bg-critical/20 text-critical" : "bg-warning/20 text-warning"
          }`}
        >
          {isCritical ? "❗" : "⚠"}
        </span>
        <h3 className={`text-sm font-semibold ${isCritical ? "text-critical" : "text-warning"}`}>
          {isCritical ? "Critical Spike Detected" : "Above Target Threshold"}
        </h3>
        <span
          className={`rounded px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
            anomaly.status === "resolved"
              ? "bg-normal/10 text-normal"
              : anomaly.status === "acknowledged"
                ? "bg-air/10 text-air"
                : isCritical
                  ? "bg-critical/10 text-critical"
                  : "bg-warning/10 text-warning"
          }`}
        >
          {anomaly.status}
        </span>
        <time dateTime={new Date(anomaly.timestamp).toISOString()} className="ml-auto font-mono text-xs text-muted">
          {formatDateTime(anomaly.timestamp)}
        </time>
      </header>

      <div className="grid grid-cols-4 gap-3 border-t border-line pt-3 font-mono">
        <div>
          <p className="text-[10px] uppercase tracking-wider text-muted">Meter</p>
          <p className="mt-0.5 truncate text-sm font-semibold" style={{ color }}>
            {anomaly.meterName}
          </p>
          <p className="text-[11px] text-muted">{anomaly.meterId}</p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wider text-muted">Expected Range</p>
          <p className="mt-0.5 text-sm tabular-nums text-slate-300">
            {formatNumber(expectedLow)}–{formatNumber(expectedHigh)}
          </p>
          <p className="text-[11px] text-muted">{unit ?? ENERGY_UNITS[anomaly.energyType]} (±15% of avg)</p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wider text-muted">Actual</p>
          <p className="mt-0.5 text-sm font-bold tabular-nums text-slate-100">
            {formatNumber(anomaly.value)} {unit ?? ENERGY_UNITS[anomaly.energyType]}
          </p>
          <p className="text-[11px] tabular-nums text-muted">baseline {formatNumber(anomaly.baseline)}</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] uppercase tracking-wider text-muted">Deviation</p>
          <p className={`mt-0.5 text-lg font-bold tabular-nums ${isCritical ? "text-critical" : "text-warning"}`}>
            +{anomaly.deviationPct}%
          </p>
        </div>
      </div>

      <footer className="mt-3 rounded-md bg-base px-3 py-2">
        <p className="font-sans text-xs leading-relaxed text-muted">{anomaly.estimatedCause}</p>
      </footer>
    </article>
  );
}
