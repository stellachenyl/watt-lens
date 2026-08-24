"use client";

import { useMemo } from "react";
import { useRealtime } from "@/hooks/useRealtime";
import { CarbonEquivalentDisplay } from "@/components/widgets/CarbonEquivalentDisplay";
import { CARBON_FACTORS_KG_PER_UNIT, ENERGY_COLORS, TARIFFS, TREES_PER_TONNE_CO2 } from "@/lib/constants";
import type { EnergyType } from "@/lib/types";

export default function CarbonReportPage() {
  const { readings, meters } = useRealtime();

  const report = useMemo(() => {
    let totalKg = 0;
    const byType = new Map<EnergyType, number>();
    readings.forEach((r) => {
      const meter = meters.find((m) => m.id === r.meterId);
      if (!meter) return;
      byType.set(meter.energyType, (byType.get(meter.energyType) ?? 0) + r.value);
    });
    byType.forEach((value, type) => {
      totalKg += value * CARBON_FACTORS_KG_PER_UNIT[type];
    });
    return {
      totalKg,
      breakdown: Array.from(byType.entries()).map(([type, value]) => ({
        energyType: type,
        kgCo2: value * CARBON_FACTORS_KG_PER_UNIT[type],
        color: ENERGY_COLORS[type],
      })),
    };
  }, [readings, meters]);

  return (
    <div className="space-y-4">
      <div className="flex items-baseline justify-between">
        <h1 className="text-xl font-bold text-slate-50">Carbon Report</h1>
        <p className="font-mono text-xs text-muted">Scope 1 &amp; 2 · GHG Protocol operational boundary</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-2">
          <CarbonEquivalentDisplay totalKgCo2={report.totalKg} byType={report.breakdown} />
        </div>
        <aside className="space-y-4">
          <section className="rounded-lg border border-line bg-surface p-4 shadow-card">
            <h3 className="font-mono text-[11px] uppercase tracking-wider text-muted">Emission Factors Applied</h3>
            <dl className="mt-3 space-y-2 font-mono text-xs">
              {(Object.keys(ENERGY_COLORS) as EnergyType[]).map((type) => (
                <div key={type} className="flex justify-between">
                  <dt style={{ color: ENERGY_COLORS[type] }}>{type.replace("_", " ")}</dt>
                  <dd className="tabular-nums text-slate-300">{CARBON_FACTORS_KG_PER_UNIT[type]} kg/unit</dd>
                </div>
              ))}
            </dl>
          </section>
          <section className="rounded-lg border border-line bg-surface p-4 shadow-card">
            <h3 className="font-mono text-[11px] uppercase tracking-wider text-muted">Offset Requirement</h3>
            <p className="mt-2 font-mono text-sm text-slate-200">
              ≈ {((report.totalKg / 1000) * TREES_PER_TONNE_CO2).toFixed(0)} tree-years
            </p>
            <p className="mt-2 text-xs leading-relaxed text-muted">
              At the current tariff mix ({TARIFFS.currency}
              {TARIFFS.peakRate.toFixed(2)} peak), every 10% cut in peak-hour electricity avoids roughly{" "}
              {(report.totalKg * 0.1).toFixed(0)} kg CO₂e daily.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
