"use client";

import { useMemo } from "react";
import { useRealtime } from "@/hooks/useRealtime";
import { CARBON_FACTORS_KG_PER_UNIT, TARIFFS } from "@/lib/constants";
import { formatCurrency, formatNumber } from "@/lib/format";
import type { EnergyType } from "@/lib/types";
import { round } from "@/lib/mockData";

export function KpiRow() {
  const { todayTotals, meters } = useRealtime();

  const kpis = useMemo(() => {
    const consumptionByType = new Map<EnergyType, number>();
    for (const meter of meters) {
      const total = todayTotals.get(meter.id) ?? 0;
      consumptionByType.set(
        meter.energyType,
        (consumptionByType.get(meter.energyType) ?? 0) + total
      );
    }

    const total = Array.from(consumptionByType.values()).reduce((a, b) => a + b, 0);
    const cost =
      (consumptionByType.get("electricity") ?? 0) * TARIFFS.peakRate +
      ((consumptionByType.get("gas") ?? 0) + (consumptionByType.get("compressed_air") ?? 0) + (consumptionByType.get("water") ?? 0)) *
        TARIFFS.offPeakRate;

    let carbon = 0;
    consumptionByType.forEach((value, type) => {
      carbon += value * CARBON_FACTORS_KG_PER_UNIT[type];
    });

    const unitsProduced = 4820;
    const intensity = total > 0 ? total / unitsProduced : 0;

    return {
      total: round(total, 1),
      cost: round(cost, 2),
      carbon: round(carbon, 1),
      intensity: round(intensity, 3),
      streamCount: consumptionByType.size,
    };
  }, [todayTotals, meters]);

  const cards = [
    {
      label: "Total Consumption Today",
      value: formatNumber(kpis.total),
      unit: "kWh eq.",
      accent: "#F59E0B",
      note: `${kpis.streamCount} energy streams accumulated since midnight`,
    },
    {
      label: "Cost Today",
      value: formatCurrency(kpis.cost),
      unit: "",
      accent: "#10B981",
      note: `Peak ${TARIFFS.currency}${TARIFFS.peakRate.toFixed(2)} / Off-Peak ${TARIFFS.currency}${TARIFFS.offPeakRate.toFixed(2)}`,
    },
    {
      label: "Energy Intensity",
      value: kpis.intensity.toFixed(3),
      unit: "kWh/unit",
      accent: "#38BDF8",
      note: "Target ≤ 0.380 kWh/unit produced",
    },
    {
      label: "Carbon Emitted",
      value: formatNumber(kpis.carbon),
      unit: "kg CO₂e",
      accent: "#3B82F6",
      note: "Grid factor 0.57 kg/kWh (Peninsular)",
    },
  ];

  return (
    <section aria-label="Key performance indicators" className="grid grid-cols-4 gap-4">
      {cards.map((card) => (
        <article key={card.label} className="rounded-lg border border-line bg-surface p-4 shadow-card">
          <p className="font-mono text-[11px] uppercase tracking-wider text-muted">{card.label}</p>
          <p className="mt-2 flex items-baseline gap-1.5">
            <span
              className="font-mono text-2xl font-bold tabular-nums"
              style={{ color: card.accent }}
              aria-label={`${card.label}: ${card.value} ${card.unit}`}
            >
              {card.value}
            </span>
            {card.unit && (
              <span className="font-mono text-xs text-muted">{card.unit}</span>
            )}
          </p>
          <p className="mt-2 border-t border-line pt-2 text-[11px] leading-snug text-muted">{card.note}</p>
        </article>
      ))}
    </section>
  );
}
