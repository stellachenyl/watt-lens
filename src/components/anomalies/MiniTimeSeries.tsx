"use client";

import { useMemo } from "react";
import { ENERGY_COLORS } from "@/lib/constants";
import type { EnergyType, HistoryPoint } from "@/lib/types";

export interface MiniTimeSeriesProps {
  history: HistoryPoint[];
  spikeValue: number;
  spikeTimestamp: number;
  energyType: EnergyType;
}

const W = 560;
const H = 140;

export default function MiniTimeSeries({ history, spikeValue, spikeTimestamp, energyType }: MiniTimeSeriesProps) {
  const color = ENERGY_COLORS[energyType];

  const { path, points } = useMemo(() => {
    const tail = history.slice(-72);
    const all = [...tail.map((p) => p.value), spikeValue];
    const maxV = Math.max(...all) * 1.1;
    const minT = tail[0]?.timestamp ?? spikeTimestamp;
    const maxT = Math.max(spikeTimestamp, tail[tail.length - 1]?.timestamp ?? spikeTimestamp);
    const x = (ts: number) => ((ts - minT) / Math.max(maxT - minT, 1)) * (W - 8) + 4;
    const y = (v: number) => H - 8 - (v / maxV) * (H - 16);
    let d = "";
    for (let i = 0; i < tail.length; i++) {
      const p = tail[i]!;
      d += `${i === 0 ? "M" : "L"}${x(p.timestamp).toFixed(1)},${y(p.value).toFixed(1)} `;
    }
    return { path: d, points: { spikeX: x(spikeTimestamp), spikeY: y(spikeValue), baseY: y(maxV * 0.9), topY: y(0) } };
  }, [history, spikeValue, spikeTimestamp]);

  return (
    <figure className="rounded-md border border-line bg-base p-3">
      <figcaption className="mb-2 font-mono text-[10px] uppercase tracking-wider text-muted">
        Spike in context — trailing 72h vs detected reading
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Mini time series showing the anomalous spike against recent history" className="w-full">
        <line x1="0" x2={W} y1={points.baseY} y2={points.baseY} stroke="#10B981" strokeDasharray="5 4" strokeWidth="1" />
        <path d={path} fill="none" stroke={color} strokeWidth="1.5" />
        <circle cx={points.spikeX} cy={points.spikeY} r="4" fill="#EF4444" />
        <text x={Math.min(points.spikeX + 8, W - 60)} y={Math.max(points.spikeY - 6, 12)} className="font-mono" fontSize="10" fill="#EF4444">
          {spikeValue.toFixed(1)}
        </text>
      </svg>
    </figure>
  );
}
