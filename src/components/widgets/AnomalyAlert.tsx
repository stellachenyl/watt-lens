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

  return (
    <article
      role="alert"
      className={`rounded-lg border bg-surface p-4 shadow-card ${
        isCritical ? "border-critical/60 shadow-glowCritical" : "border-warning/50"
      }`}
    >
      <header className="mb-2 flex items-center gap-2">
        <span
          aria-hidden
          className={`flex h-6 w-6 items-center justify-center rounded text-sm font-bold ${
            isCritical ? "bg-critical/20 text-critical" : "bg-warning/20 text-warning"
          }`}
        >
          !
        </span>
        <h3 className={`text-sm font-semibold ${isCritical ? "text-critical" : "text-warning"}`}>
          {isCritical ? "Critical Spike Detected" : "Above Target Threshold"}
        </h3>
        <time dateTime={new Date(anomaly.timestamp).toISOString()} className="ml-auto font-mono text-xs text-muted">
          {formatDateTime(anomaly.timestamp)}
        </time>
      </header>

      <div className="grid grid-cols-3 gap-3 border-t border-line pt-3 font-mono">
        <div>
          <p className="text-[10px] uppercase tracking-wider text-muted">Meter</p>
          <p className="mt-0.5 truncate text-sm font-semibold" style={{ color }}>
            {anomaly.meterName}
          </p>
          <p className="text-[11px] text-muted">{anomaly.meterId}</p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wider text-muted">Reading</p>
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
