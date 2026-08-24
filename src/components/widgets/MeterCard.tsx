"use client";

import { ENERGY_COLORS, ENERGY_LABELS, ENERGY_UNITS } from "@/lib/constants";
import type { Meter, Reading } from "@/lib/types";
import { trailingAverage } from "@/lib/anomaly";
import type { HistoryPoint } from "@/lib/types";

export interface MeterCardProps {
  meter: Meter;
  reading?: Reading;
  history: HistoryPoint[];
}

export function MeterCard({ meter, reading, history }: MeterCardProps) {
  const color = ENERGY_COLORS[meter.energyType];
  const baseline = trailingAverage(history.slice(-24));
  const hasReading = Boolean(reading);
  const trendUp = (reading?.value ?? 0) > baseline;
  const trendPct = baseline > 0 ? ((reading?.value ?? 0) - baseline) / baseline : 0;

  return (
    <article
      className={`rounded-lg border bg-surface p-4 shadow-card transition-colors hover:border-slate-500 ${
        hasReading && baseline > 0 && (reading!.value / baseline) > 1.5
          ? "border-critical/60 shadow-glowCritical"
          : hasReading && baseline > 0 && (reading!.value / baseline) > 1.2
            ? "border-warning/50 shadow-[0_0_14px_rgba(245,158,11,0.35)]"
            : "border-line"
      }`}
    >
      <header className="mb-3 flex items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-100">{meter.name}</h3>
          <p className="mt-0.5 font-mono text-xs text-muted">{meter.location}</p>
        </div>
        <span
          role="status"
          aria-label={meter.online ? "Meter online" : "Meter offline"}
          className={`flex items-center gap-1.5 rounded px-1.5 py-0.5 font-mono text-[10px] uppercase ${
            meter.online ? "bg-normal/10 text-normal" : "bg-critical/10 text-critical"
          }`}
        >
          <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${meter.online ? "bg-normal" : "bg-critical"}`} />
          {meter.online ? "Online" : "Offline"}
        </span>
      </header>

      <div className="flex items-baseline gap-2">
        <span className="font-mono text-2xl font-bold tabular-nums text-slate-50">
          {hasReading ? reading!.value.toFixed(1) : "—"}
        </span>
        <span className="font-mono text-sm" style={{ color }}>
          {ENERGY_UNITS[meter.energyType]}
        </span>
        {hasReading && (
          <span className="ml-auto flex items-center gap-1 font-mono text-xs">
            <span aria-hidden style={{ color: trendUp ? "#EF4444" : "#10B981" }}>
              {trendUp ? "▲" : "▼"}
            </span>
            <span style={{ color: trendUp ? "#EF4444" : "#10B981" }}>
              {trendPct >= 0 ? "+" : ""}
              {(trendPct * 100).toFixed(1)}%
            </span>
            <abbr title="vs 24h average" className="no-underline text-muted">24h avg</abbr>
          </span>
        )}
      </div>

      <footer className="mt-3 flex items-center justify-between border-t border-line pt-2 font-mono text-xs">
        <span className="text-muted">{ENERGY_LABELS[meter.energyType]}</span>
        <span className="text-slate-300">
          {hasReading
            ? `rate ${(reading!.rate ?? 0).toFixed(2)} ${ENERGY_UNITS[meter.energyType]}/min`
            : "awaiting telemetry"}
        </span>
      </footer>
    </article>
  );
}
