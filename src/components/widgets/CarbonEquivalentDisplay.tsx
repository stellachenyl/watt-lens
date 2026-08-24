"use client";

import { TREES_PER_TONNE_CO2 } from "@/lib/constants";
import { formatNumber } from "@/lib/format";

export interface CarbonEquivalentDisplayProps {
  totalKgCo2: number;
  byType: Array<{ energyType: string; kgCo2: number; color: string }>;
}

export function CarbonEquivalentDisplay({ totalKgCo2, byType }: CarbonEquivalentDisplayProps) {
  const trees = (totalKgCo2 / 1000) * TREES_PER_TONNE_CO2;
  const max = Math.max(...byType.map((b) => b.kgCo2), 1);

  return (
    <section className="rounded-lg border border-line bg-surface p-5 shadow-card">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">Carbon Equivalent</h3>

      <div className="mt-4 flex items-end gap-6">
        <div>
          <p className="font-mono text-4xl font-bold tabular-nums text-slate-50">
            {formatNumber(totalKgCo2)}
          </p>
          <p className="mt-1 font-mono text-sm text-muted">kg CO₂e emitted today</p>
        </div>
        <div className="ml-auto rounded-md border border-normal/30 bg-normal/10 px-4 py-2 text-right">
          <p className="font-mono text-2xl font-bold tabular-nums text-normal">
            ≈ {trees.toFixed(0)} 🌳
          </p>
          <p className="font-sans text-xs text-muted">tree-years to offset ({TREES_PER_TONNE_CO2} t/CO₂ per tree)</p>
        </div>
      </div>

      <ul className="mt-5 space-y-3" aria-label="Emissions by energy type">
        {byType.map((item) => (
          <li key={item.energyType}>
            <div className="mb-1 flex items-center justify-between font-mono text-xs">
              <span className="uppercase tracking-wider text-muted">{labelFor(item.energyType)}</span>
              <span className="tabular-nums text-slate-300">{formatNumber(item.kgCo2)} kg</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-base" role="presentation">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{ width: `${(item.kgCo2 / max) * 100}%`, backgroundColor: item.color }}
              />
            </div>
          </li>
        ))}
      </ul>

      <p className="mt-4 border-t border-line pt-3 font-sans text-xs leading-relaxed text-muted">
        Emissions computed with grid emission factors for Peninsular Malaysia. Reducing electricity
        draw during peak hours delivers the largest carbon and cost savings.
      </p>
    </section>
  );
}

function labelFor(type: string): string {
  switch (type) {
    case "electricity":
      return "Electricity";
    case "gas":
      return "Gas";
    case "compressed_air":
      return "Compressed Air";
    case "water":
      return "Water";
    default:
      return type;
  }
}
