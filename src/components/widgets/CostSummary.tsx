"use client";

import { useEffect, useRef, useState } from "react";
import { ENERGY_COLORS, ENERGY_LABELS, ENERGY_UNITS, TARIFFS } from "@/lib/constants";
import type { CostBreakdownItem, EnergyType } from "@/lib/types";
import { formatCurrency, formatNumber } from "@/lib/format";
import { Tabs } from "@/components/ui/Tabs";

export interface CostSummaryProps {
  items: CostBreakdownItem[];
}

type Period = "daily" | "weekly" | "monthly";

const PERIOD_DIVISOR: Record<Period, number> = { daily: 1, weekly: 7, monthly: 30 };

export function CostSummary({ items }: CostSummaryProps) {
  const [period, setPeriod] = useState<Period>("daily");
  const previousCosts = useRef<Map<string, number>>(new Map());
  const [flashing, setFlashing] = useState<Set<string>>(() => new Set());

  const scaled = items.map((item) => {
    const factor = period === "daily" ? 1 : period === "weekly" ? PERIOD_DIVISOR.weekly : PERIOD_DIVISOR.monthly;
    return {
      ...item,
      consumption: item.consumption * factor,
      cost: item.cost * factor,
      budget: item.budget * factor,
    };
  });

  useEffect(() => {
    const next = new Set<string>();
    for (const item of scaled) {
      const prev = previousCosts.current.get(item.energyType);
      if (prev !== undefined && prev > 0 && Math.abs(item.cost - prev) / prev > 0.1) {
        next.add(item.energyType);
      }
      previousCosts.current.set(item.energyType, item.cost);
    }
    if (next.size > 0) {
      setFlashing(next);
      const timer = setTimeout(() => setFlashing(new Set()), 900);
      return () => clearTimeout(timer);
    }
  }, [scaled]);

  const totalCost = scaled.reduce((a, i) => a + i.cost, 0);
  const totalBudget = scaled.reduce((a, i) => a + i.budget, 0);
  const variance = ((totalCost - totalBudget) / (totalBudget || 1)) * 100;

  return (
    <section className="rounded-lg border border-line bg-surface p-4 shadow-card">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
          Cost Breakdown by Energy Type
        </h3>
        <Tabs
          activeId={period}
          onChange={(id) => setPeriod(id as Period)}
          items={[
            { id: "daily", label: "Daily" },
            { id: "weekly", label: "Weekly" },
            { id: "monthly", label: "Monthly" },
          ]}
        />
      </header>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <caption className="sr-only">Energy cost breakdown compared to budget</caption>
          <thead>
            <tr className="border-b border-line text-left font-mono text-xs uppercase tracking-wider text-muted">
              <th scope="col" className="pb-2 pr-3 font-normal">Energy Type</th>
              <th scope="col" className="pb-2 px-3 text-right font-normal">Consumption</th>
              <th scope="col" className="pb-2 px-3 text-right font-normal">Cost</th>
              <th scope="col" className="pb-2 px-3 text-right font-normal">Budget</th>
              <th scope="col" className="pb-2 pl-3 text-right font-normal">Variance</th>
            </tr>
          </thead>
          <tbody className="font-mono">
            {scaled.map((item) => {
              const delta = ((item.cost - item.budget) / (item.budget || 1)) * 100;
              const over = delta > 0;
              return (
                <tr key={item.energyType} className="border-b border-line/50 last:border-0">
                  <td className="py-2.5 pr-3">
                    <span className="flex items-center gap-2 font-sans text-slate-200">
                      <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: ENERGY_COLORS[item.energyType] }} />
                      {ENERGY_LABELS[item.energyType]}
                    </span>
                  </td>
                  <td className="px-3 text-right tabular-nums text-slate-300">
                    {formatNumber(item.consumption)} {ENERGY_UNITS[item.energyType as EnergyType]}
                  </td>
                  <td className={`px-3 text-right tabular-nums font-semibold text-slate-100 ${flashing.has(item.energyType) ? "flash-change" : ""}`}>
                    {formatCurrency(item.cost)}
                  </td>
                  <td className="px-3 text-right tabular-nums text-muted">{formatCurrency(item.budget)}</td>
                  <td className={`pl-3 text-right tabular-nums ${over ? "text-critical" : "text-normal"}`}>
                    {over ? "+" : ""}
                    {delta.toFixed(1)}%
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="font-mono">
              <td className="pt-3 pr-3 text-xs uppercase tracking-wider text-muted">Total</td>
              <td />
              <td className="px-3 pt-3 text-right text-base font-bold tabular-nums text-slate-50">{formatCurrency(totalCost)}</td>
              <td className="px-3 pt-3 text-right text-xs tabular-nums text-muted">{formatCurrency(totalBudget)} budget</td>
              <td className={`pl-3 pt-3 text-right text-sm font-semibold tabular-nums ${variance > 0 ? "text-critical" : "text-normal"}`}>
                {variance > 0 ? "+" : ""}
                {variance.toFixed(1)}%
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      <p className="mt-3 font-mono text-[11px] text-muted">
        Tariff applied — Peak ({TARIFFS.peakRate.toFixed(2)}) / Off-Peak ({TARIFFS.offPeakRate.toFixed(2)}) {TARIFFS.currency}/kWh
      </p>
    </section>
  );
}
