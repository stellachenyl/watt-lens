"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { useRealtime } from "@/hooks/useRealtime";
import { useConfig, unitRate } from "@/hooks/useConfig";
import { Input } from "@/components/ui/Input";
import { ENERGY_COLORS, ENERGY_UNITS } from "@/lib/constants";
import { formatCurrency, formatNumber } from "@/lib/format";
import type { EnergyType } from "@/lib/types";

const IndustryBenchmarkCard = dynamic(() => import("@/components/benchmarks/IndustryBenchmarkCard"), {
  ssr: false,
  loading: () => (
    <div role="status" aria-label="Loading benchmark" className="h-40 rounded-lg border border-line bg-surface p-4">
      <div className="skeleton h-full w-full" />
    </div>
  ),
});

const AREA_LABELS: Record<string, string> = {
  "area-stamping": "Stamping",
  "area-assembly": "Assembly",
  "area-compressor": "Compressor Room",
  "area-utilities": "Utilities & Treatment",
};

const BEST_IN_CLASS: Array<{ metric: string; topPerformer: string; unit: string }> = [
  { metric: "Energy intensity", topPerformer: "0.285", unit: "kWh/unit" },
  { metric: "Compressed air per unit", topPerformer: "1.9", unit: "m³/unit" },
  { metric: "Electricity cost share of COGS", topPerformer: "4.1", unit: "%" },
  { metric: "Peak demand utilization", topPerformer: "91", unit: "%" },
];

export default function BenchmarksPage() {
  const { todayTotals, meters } = useRealtime();
  const { config } = useConfig();
  const [shiftPct, setShiftPct] = useState(20);

  const comparison = useMemo(() => {
    let total = 0;
    let cost = 0;
    const byArea = new Map<string, number>();
    for (const meter of meters) {
      const t = todayTotals.get(meter.id) ?? 0;
      total += t;
      cost += t * unitRate(meter.energyType, config);
      byArea.set(
        meter.areaId,
        (byArea.get(meter.areaId) ?? 0) + (meter.energyType === "electricity" ? t : t * 0.3)
      );
    }
    const previousFactor = 1.07;
    return {
      total,
      cost,
      byArea,
      prevTotal: total * previousFactor,
      prevCost: cost * previousFactor,
      intensity: total / Math.max(config.unitsProducedToday, 1),
      prevIntensity: (total * previousFactor) / Math.max(config.unitsProducedToday, 1),
    };
  }, [todayTotals, meters, config]);

  const monthlySavings = useMemo(() => {
    const electricityDaily = todayTotals.get("M-EL-001") ?? 0;
    const shiftableKwhDaily = (electricityDaily * shiftPct) / 100;
    return shiftableKwhDaily * Math.max(config.tariffPeak - config.tariffOffPeak, 0) * 30;
  }, [todayTotals, shiftPct, config]);

  return (
    <div className="space-y-4">
      <div className="flex items-baseline justify-between">
        <h1 className="text-xl font-bold text-slate-50">Energy Benchmarking</h1>
        <p className="font-mono text-xs text-muted">Current period vs previous period · industry reference set</p>
      </div>

      <section aria-label="Period over period comparison" className="grid grid-cols-3 gap-4">
        {[
          { label: "Consumption", current: `${formatNumber(comparison.total)} kWh eq.`, delta: pct(comparison.total, comparison.prevTotal) },
          { label: "Cost", current: formatCurrency(comparison.cost), delta: pct(comparison.cost, comparison.prevCost) },
          { label: "Energy Intensity", current: `${comparison.intensity.toFixed(3)} kWh/unit`, delta: pct(comparison.intensity, comparison.prevIntensity) },
        ].map((card) => (
          <article key={card.label} className="rounded-lg border border-line bg-surface p-4 shadow-card animate-fade-in-up">
            <p className="font-mono text-[11px] uppercase tracking-wider text-muted">{card.label}</p>
            <p className="mt-2 font-mono text-xl font-bold tabular-nums text-slate-50">{card.current}</p>
            <p className={`mt-1 font-mono text-xs ${card.delta <= 0 ? "text-normal" : "text-critical"}`}>
              {card.delta <= 0 ? "▼" : "▲"} {Math.abs(card.delta).toFixed(1)}% vs previous period
            </p>
          </article>
        ))}
      </section>

      <div className="grid grid-cols-2 gap-4">
        <section className="rounded-lg border border-line bg-surface p-4 shadow-card animate-fade-in-up" aria-label="Consumption by area">
          <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-muted">By Area (kWh-equivalent today)</h3>
          <ul className="space-y-3">
            {Array.from(comparison.byArea.entries()).map(([areaId, value]) => {
              const max = Math.max(...Array.from(comparison.byArea.values()), 1);
              return (
                <li key={areaId}>
                  <div className="mb-1 flex justify-between font-mono text-xs">
                    <span className="text-slate-300">{AREA_LABELS[areaId] ?? areaId}</span>
                    <span className="tabular-nums text-muted">{formatNumber(value)}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-base">
                    <div
                      className="h-full rounded-full bg-accent transition-[width] duration-600"
                      style={{ width: `${(value / max) * 100}%`, transitionDuration: "600ms" }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <IndustryBenchmarkCard
          headline={
            comparison.intensity > 0.342
              ? `Your energy intensity is ${(((comparison.intensity - 0.342) / 0.342) * 100).toFixed(0)}% above industry average for similar facilities`
              : "Your energy intensity is at or below the industry average for similar facilities"
          }
          yourValue={comparison.intensity}
        />
      </div>

      <section className="rounded-lg border border-line bg-surface p-4 shadow-card animate-fade-in-up" aria-label="Best in class targets">
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">Best-in-Class Targets</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left font-mono text-xs uppercase tracking-wider text-muted">
              <th scope="col" className="pb-2 font-normal">Metric</th>
              <th scope="col" className="pb-2 text-right font-normal">Top Quartile</th>
              <th scope="col" className="pb-2 pl-3 text-right font-normal">Your Gap</th>
            </tr>
          </thead>
          <tbody className="font-mono">
            <tr className="border-b border-line/50">
              <td className="py-2 font-sans text-slate-200">Energy intensity</td>
              <td className="py-2 text-right tabular-nums text-slate-100">0.285 kWh/unit</td>
              <td className={`py-2 pl-3 text-right tabular-nums ${comparison.intensity > 0.285 ? "text-critical" : "text-normal"}`}>
                {comparison.intensity > 0.285 ? "+" : ""}
                {(((comparison.intensity - 0.285) / 0.285) * 100).toFixed(1)}%
              </td>
            </tr>
            {BEST_IN_CLASS.slice(1).map((row) => (
              <tr key={row.metric} className="border-b border-line/50 last:border-0">
                <td className="py-2 font-sans text-slate-200">{row.metric}</td>
                <td className="py-2 text-right tabular-nums text-slate-100">
                  {row.topPerformer} {row.unit}
                </td>
                <td className="py-2 pl-3 text-right text-muted">—</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="rounded-lg border border-accent/30 bg-accent/5 p-4 animate-fade-in-up" aria-label="Improvement opportunity calculator">
        <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">Improvement Opportunity Calculator</h3>
        <div className="mt-3 flex flex-wrap items-end gap-4">
          <Input
            label="Shift % of peak load to off-peak"
            type="number"
            min={0}
            max={100}
            value={String(shiftPct)}
            onChange={(e) => setShiftPct(Math.min(Math.max(Number(e.target.value) || 0, 0), 100))}
            className="w-44"
          />
          <p className="pb-2 font-mono text-lg text-slate-100" role="status">
            ≈ <strong className="font-bold text-accent">{formatCurrency(monthlySavings)}</strong>
            <span className="ml-1 text-xs text-muted">saved / month at RM{config.tariffPeak.toFixed(2)}→RM{config.tariffOffPeak.toFixed(2)} differential</span>
          </p>
        </div>
      </section>
    </div>
  );
}

function pct(current: number, previous: number): number {
  if (!previous) return 0;
  return ((current - previous) / previous) * 100;
}
