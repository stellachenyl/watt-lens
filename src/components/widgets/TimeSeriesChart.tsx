"use client";

import { useId, useMemo } from "react";
import { ENERGY_COLORS, ENERGY_LABELS, ENERGY_UNITS } from "@/lib/constants";
import type { EnergyType, HistoryPoint } from "@/lib/types";

export interface TimeSeriesChartProps {
  series: HistoryPoint[];
  targetValue: number;
  energyType: EnergyType;
  title?: string;
  height?: number;
  emptyMessage?: string;
}

const W = 800;
const PAD = { top: 16, right: 16, bottom: 28, left: 56 };

export function TimeSeriesChart({
  series,
  targetValue,
  energyType,
  title = "Consumption — Last 24 Hours",
  height = 260,
  emptyMessage = "Awaiting telemetry stream…",
}: TimeSeriesChartProps) {
  const color = ENERGY_COLORS[energyType];
  const unit = ENERGY_UNITS[energyType];
  const gradientId = `grad-${useId()}`;

  const { path, area, maxVal, minTs, maxTs } = useMemo(() => {
    if (series.length === 0) {
      return { path: "", area: "", maxVal: targetValue * 1.2, minTs: 0, maxTs: 1 };
    }
    const values = [...series.map((p) => p.value), targetValue];
    const maxV = Math.max(...values) * 1.08;
    const minT = series[0]?.timestamp ?? 0;
    const maxT = series[series.length - 1]?.timestamp ?? Date.now();
    const innerW = W - PAD.left - PAD.right;
    const innerH = height - PAD.top - PAD.bottom;
    const x = (ts: number) => PAD.left + ((ts - minT) / Math.max(maxT - minT, 1)) * innerW;
    const y = (v: number) => PAD.top + innerH - (v / maxV) * innerH;
    let d = "";
    for (let i = 0; i < series.length; i++) {
      const p = series[i] as HistoryPoint;
      d += `${i === 0 ? "M" : "L"}${x(p.timestamp).toFixed(1)},${y(p.value).toFixed(1)} `;
    }
    const a = `${d}L${x(maxT).toFixed(1)},${(PAD.top + innerH).toFixed(1)} L${x(minT).toFixed(1)},${(
      PAD.top + innerH
    ).toFixed(1)} Z`;
    return { path: d, area: a, maxVal: maxV, minTs: minT, maxTs: maxT };
  }, [series, targetValue, height]);

  const innerH = height - PAD.top - PAD.bottom;

  return (
    <section className="animate-fade-in-up rounded-lg border border-line bg-surface p-4 shadow-card">
      <header className="mb-3 flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">{title}</h3>
        <div className="flex items-center gap-4 font-mono text-xs text-muted">
          <span className="flex items-center gap-1.5">
            <span aria-hidden className="inline-block h-2 w-4 rounded-sm" style={{ backgroundColor: color }} />
            Actual ({unit})
          </span>
          <span className="flex items-center gap-1.5">
            <span aria-hidden className="inline-block h-0 w-4 border-t border-dashed border-normal" />
            Target
          </span>
        </div>
      </header>
      {path ? (
        <div>
        <svg viewBox={`0 0 ${W} ${height}`} role="img" aria-label={`${ENERGY_LABELS[energyType]} consumption over time with target line`} className="w-full">
          {[0.25, 0.5, 0.75].map((f) => (
            <line
              key={f}
              x1={PAD.left}
              x2={W - PAD.right}
              y1={PAD.top + innerH * f}
              y2={PAD.top + innerH * f}
              stroke="#1E293B"
              strokeWidth="1"
            />
          ))}
          {[maxVal, maxVal / 2, 0].map((v, i) => (
            <text
              key={i}
              x={PAD.left - 8}
              y={(i === 2 ? height - PAD.bottom : PAD.top + innerH * (1 - v / maxVal)) + (i === 2 ? 0 : 3)}
              textAnchor="end"
              className="font-mono"
              fontSize="10"
              fill="#64748B"
            >
              {v.toFixed(0)}
            </text>
          ))}
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.35" />
              <stop offset="100%" stopColor={color} stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <path d={area} fill={`url(#${gradientId})`} />
          <path d={path} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" />
          <line
            x1={PAD.left}
            x2={W - PAD.right}
            y1={PAD.top + innerH - (targetValue / maxVal) * innerH}
            y2={PAD.top + innerH - (targetValue / maxVal) * innerH}
            stroke="#10B981"
            strokeDasharray="6 4"
            strokeWidth="1.5"
          />
          <text x={W - PAD.right} y={height - 8} textAnchor="end" className="font-mono" fontSize="10" fill="#64748B">
            {new Date(maxTs).toLocaleTimeString("en-MY", { hour: "2-digit", minute: "2-digit" })}
          </text>
          <text x={PAD.left} y={height - 8} textAnchor="start" className="font-mono" fontSize="10" fill="#64748B">
            {new Date(minTs).toLocaleTimeString("en-MY", { hour: "2-digit", minute: "2-digit" })}
          </text>
        </svg>
        <details className="mt-2">
          <summary className="cursor-pointer font-mono text-xs text-muted hover:text-slate-300 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent">
            View data table
          </summary>
          <table className="mt-2 w-full font-mono text-xs">
            <caption className="sr-only">
              {ENERGY_LABELS[energyType]} consumption readings with target reference
            </caption>
            <thead>
              <tr className="text-left text-muted">
                <th scope="col" className="py-1 font-normal">Time</th>
                <th scope="col" className="py-1 text-right font-normal">Value ({unit})</th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {series.map((p) => (
                <tr key={p.timestamp}>
                  <td className="py-0.5 text-slate-400">{new Date(p.timestamp).toLocaleString("en-MY", { hour12: false })}</td>
                  <td className="py-0.5 text-right text-slate-300">{p.value.toFixed(1)}</td>
                </tr>
              ))}
              <tr>
                <td className="py-0.5 text-normal">Target</td>
                <td className="py-0.5 text-right text-normal">{targetValue.toFixed(1)}</td>
              </tr>
            </tbody>
          </table>
        </details>
        </div>
      ) : (
        <p role="status" className="flex h-40 items-center justify-center font-mono text-sm text-muted">
          {emptyMessage}
        </p>
      )}
    </section>
  );
}
