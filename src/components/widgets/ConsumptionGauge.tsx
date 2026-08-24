"use client";

import { useAnimatedValue } from "@/hooks/useAnimatedValue";
import { ENERGY_COLORS, ENERGY_LABELS } from "@/lib/constants";

export interface ConsumptionGaugeProps {
  currentKw: number;
  peakKw: number;
  energyType?: keyof typeof ENERGY_COLORS;
}

function zoneFor(value: number, peak: number): { label: string; color: string } {
  const ratio = peak > 0 ? value / peak : 0;
  if (ratio < 0.7) return { label: "Normal", color: "#10B981" };
  if (ratio < 0.9) return { label: "Above Target", color: "#F59E0B" };
  return { label: "Critical Spike", color: "#EF4444" };
}

export function ConsumptionGauge({ currentKw, peakKw, energyType = "electricity" }: ConsumptionGaugeProps) {
  const ratio = Math.min(currentKw / (peakKw || 1), 1);
  const zone = zoneFor(currentKw, peakKw);
  const arc = 264;
  const offset = arc * (1 - ratio);
  const typeColor = ENERGY_COLORS[energyType];
  const animatedKw = useAnimatedValue(currentKw);

  return (
    <section
      aria-label={`Current ${ENERGY_LABELS[energyType]} draw gauge`}
      className="flex flex-col items-center rounded-lg border border-line bg-surface p-5 shadow-card"
    >
      <h3 className="mb-2 self-start text-xs font-semibold uppercase tracking-wider text-muted">
        Live Power Draw
      </h3>
      <svg viewBox="0 0 120 78" className="w-48" role="img" aria-hidden="true">
        <path
          d="M12 70 A48 48 0 0 1 108 70"
          fill="none"
          stroke="#334155"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <path
          d="M12 70 A48 48 0 0 1 108 70"
          fill="none"
          stroke={zone.color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={arc}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 1.2s ease, stroke 0.6s ease" }}
        />
        <text x="60" y="58" textAnchor="middle" className="fill-slate-50 font-mono text-[20px] font-bold">
          {animatedKw.toFixed(0)}
        </text>
        <text x="60" y="72" textAnchor="middle" className="font-mono text-[8px]" fill="#94A3B8">
          kW / peak {peakKw}
        </text>
      </svg>
      <div className="mt-2 flex w-full items-center justify-between border-t border-line pt-3 text-xs">
        <span className="font-mono uppercase tracking-wider" style={{ color: typeColor }}>
          {ENERGY_LABELS[energyType]}
        </span>
        <span
          role="status"
          aria-live="polite"
          className="rounded px-2 py-0.5 font-mono font-semibold uppercase"
          style={{ backgroundColor: `${zone.color}22`, color: zone.color }}
        >
          {zone.label}
        </span>
      </div>
    </section>
  );
}
