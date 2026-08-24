"use client";

import { useMemo } from "react";
import { useRealtime } from "@/hooks/useRealtime";
import { CostSummary } from "@/components/widgets/CostSummary";
import { ComparisonTable, type ComparisonRow } from "@/components/widgets/ComparisonTable";
import { CARBON_FACTORS_KG_PER_UNIT, ENERGY_UNITS } from "@/lib/constants";
import type { CostBreakdownItem, EnergyType } from "@/lib/types";

const DAILY_BUDGETS: Record<EnergyType, number> = {
  electricity: 4200,
  gas: 1450,
  compressed_air: 3100,
  water: 950,
};

const COMPARISON_ROWS: ComparisonRow[] = [
  { machine: "Press 400T #1", beforeIntensity: 0.412, afterIntensity: 0.361, unit: "kWh/unit" },
  { machine: "Robot Cell R1-R4", beforeIntensity: 0.288, afterIntensity: 0.243, unit: "kWh/unit" },
  { machine: "Paint Oven Burners", beforeIntensity: 0.196, afterIntensity: 0.171, unit: "kWh/unit" },
  { machine: "Compressor Comp-2 (VSD)", beforeIntensity: 0.154, afterIntensity: 0.118, unit: "kWh/unit" },
  { machine: "Pre-Treatment Wash", beforeIntensity: 0.087, afterIntensity: 0.079, unit: "kWh/unit" },
];

export default function CostAnalysisPage() {
  const { readings, meters } = useRealtime();

  const items = useMemo<CostBreakdownItem[]>(() => {
    const byType = new Map<EnergyType, number>();
    readings.forEach((r) => {
      const meter = meters.find((m) => m.id === r.meterId);
      if (!meter) return;
      byType.set(meter.energyType, (byType.get(meter.energyType) ?? 0) + r.value);
    });
    return (Object.keys(ENERGY_UNITS) as EnergyType[]).map((type) => {
      const consumption = byType.get(type) ?? 0;
      const cost =
        type === "electricity"
          ? consumption * 0.52
          : type === "gas"
            ? consumption * 0.34
            : consumption * 0.12;
      return {
        energyType: type,
        consumption,
        unit: ENERGY_UNITS[type],
        cost,
        budget: DAILY_BUDGETS[type] * (type === "electricity" ? 0.52 : type === "gas" ? 0.34 : 0.12),
      };
    });
  }, [readings, meters]);

  void CARBON_FACTORS_KG_PER_UNIT;

  return (
    <div className="space-y-4">
      <div className="flex items-baseline justify-between">
        <h1 className="text-xl font-bold text-slate-50">Cost Analysis</h1>
        <p className="font-mono text-xs text-muted">Billing-grade estimates · Peninsular Malaysia tariff schedule</p>
      </div>

      <CostSummary items={items} />
      <ComparisonTable rows={COMPARISON_ROWS} />

      <section className="rounded-lg border border-accent/30 bg-accent/5 p-4">
        <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">Savings Opportunity</h3>
        <p className="mt-2 max-w-4xl font-sans text-sm leading-relaxed text-slate-300">
          Shifting compressor loading to off-peak windows and fixing the estimated compressed-air
          distribution leak could reduce monthly spend by approximately RM 14,800 while cutting
          Scope 2 emissions. VSD compressor staging on Line A2 shows the strongest payback (≈ 9 months).
        </p>
      </section>
    </div>
  );
}
