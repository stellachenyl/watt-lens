"use client";

import { formatNumber } from "@/lib/format";

export interface ComparisonRow {
  machine: string;
  beforeIntensity: number;
  afterIntensity: number;
  unit: string;
}

export interface ComparisonTableProps {
  rows: ComparisonRow[];
  title?: string;
}

export function ComparisonTable({ rows, title = "Energy Intensity — Before vs After Optimization" }: ComparisonTableProps) {
  return (
    <section className="rounded-lg border border-line bg-surface p-4 shadow-card">
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">{title}</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <caption className="sr-only">Energy intensity per unit produced, before and after optimization</caption>
          <thead>
            <tr className="border-b border-line text-left font-mono text-xs uppercase tracking-wider text-muted">
              <th scope="col" className="pb-2 pr-3 font-normal">Machine</th>
              <th scope="col" className="pb-2 px-3 text-right font-normal">Before (kWh/unit)</th>
              <th scope="col" className="pb-2 px-3 text-right font-normal">After (kWh/unit)</th>
              <th scope="col" className="pb-2 pl-3 text-right font-normal">Δ Intensity</th>
            </tr>
          </thead>
          <tbody className="font-mono">
            {rows.map((row) => {
              const delta = row.afterIntensity - row.beforeIntensity;
              const deltaPct = (delta / row.beforeIntensity) * 100;
              const improved = delta < 0;
              return (
                <tr key={row.machine} className="border-b border-line/50 last:border-0">
                  <td className="py-2.5 pr-3 font-sans text-slate-200">{row.machine}</td>
                  <td className="px-3 text-right tabular-nums text-muted">{formatNumber(row.beforeIntensity, 3)}</td>
                  <td className="px-3 text-right tabular-nums text-slate-100">{formatNumber(row.afterIntensity, 3)}</td>
                  <td
                    className={`pl-3 text-right tabular-nums font-semibold ${
                      improved ? "text-normal" : "text-critical"
                    }`}
                  >
                    {improved ? "▼" : "▲"} {deltaPct.toFixed(1)}%
                    <span className="ml-1.5 text-[11px] text-muted">({delta >= 0 ? "+" : ""}{delta.toFixed(3)})</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
