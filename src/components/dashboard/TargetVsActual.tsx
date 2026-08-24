"use client";

import { useMemo } from "react";
import { useRealtime } from "@/hooks/useRealtime";
import { ENERGY_COLORS, ENERGY_LABELS, ENERGY_UNITS } from "@/lib/constants";
import { formatNumber } from "@/lib/format";
import type { EnergyType } from "@/lib/types";

const DAILY_TARGETS: Record<EnergyType, number> = {
  electricity: 4200,
  gas: 1450,
  compressed_air: 3100,
  water: 950,
};

export function TargetVsActual() {
  const { readings, meters } = useRealtime();

  const actuals = useMemo(() => {
    const byType = new Map<EnergyType, number>();
    readings.forEach((r) => {
      const meter = meters.find((m) => m.id === r.meterId);
      if (!meter) return;
      byType.set(meter.energyType, (byType.get(meter.energyType) ?? 0) + r.value);
    });
    return byType;
  }, [readings, meters]);

  return (
    <section className="rounded-lg border border-line bg-surface p-4 shadow-card" aria-label="Target versus actual consumption">
      <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-muted">Target vs Actual — Today</h3>
      <ul className="space-y-4">
        {(Object.keys(ENERGY_LABELS) as EnergyType[]).map((type) => {
          const target = DAILY_TARGETS[type];
          const actual = actuals.get(type) ?? 0;
          const pct = Math.min((actual / target) * 100, 100);
          const over = actual > target;
          const color = over ? "#EF4444" : pct > 85 ? "#F59E0B" : "#10B981";
          return (
            <li key={type}>
              <div className="mb-1.5 flex items-baseline justify-between font-mono text-xs">
                <span className="flex items-center gap-2">
                  <span aria-hidden className="h-2 w-2 rounded-full" style={{ backgroundColor: ENERGY_COLORS[type] }} />
                  <span className="font-sans text-slate-300">{ENERGY_LABELS[type]}</span>
                </span>
                <span className="tabular-nums text-slate-400">
                  <strong style={{ color }}>{formatNumber(actual)}</strong>
                  {" / "}
                  {formatNumber(target)} {ENERGY_UNITS[type]}
                </span>
              </div>
              <div
                role="meter"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(pct)}
                aria-label={`${ENERGY_LABELS[type]}: ${pct.toFixed(0)} percent of daily target`}
                className="relative h-3 overflow-hidden rounded-full bg-base"
              >
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${pct}%`, backgroundColor: color }}
                />
              </div>
            </li>
          );
        })}
      </ul>
      <dl className="mt-4 flex gap-4 border-t border-line pt-3 font-mono text-[10px] uppercase tracking-wider text-muted">
        <dt><span aria-hidden className="mr-1 inline-block h-1.5 w-3 rounded-sm bg-normal align-middle" />On Track</dt>
        <dd></dd>
        <dt><span aria-hidden className="mr-1 inline-block h-1.5 w-3 rounded-sm bg-warning align-middle" />&gt;85% of Target</dt>
        <dt className="ml-auto"><span aria-hidden className="mr-1 inline-block h-1.5 w-3 rounded-sm bg-critical align-middle" />Over Target</dt>
      </dl>
    </section>
  );
}
