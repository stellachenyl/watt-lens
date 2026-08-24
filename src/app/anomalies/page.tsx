"use client";

import { useRealtime } from "@/hooks/useRealtime";
import { AnomalyAlert } from "@/components/widgets/AnomalyAlert";
import { Tabs } from "@/components/ui/Tabs";
import { ENERGY_UNITS } from "@/lib/constants";
import type { EnergyType } from "@/lib/types";

export default function AnomaliesPage() {
  const { anomalies } = useRealtime();

  return (
    <div className="space-y-4">
      <div className="flex items-baseline justify-between">
        <h1 className="text-xl font-bold text-slate-50">Anomaly Detection</h1>
        <p className="font-mono text-xs text-muted">Rule: reading &gt; 150% of trailing 7-day average</p>
      </div>

      <Tabs
        items={[
          {
            id: "summary",
            label: "Detection Summary",
            content: (
              <div className="grid grid-cols-2 gap-4">
                {[
                  ["Active anomalies", anomalies.length],
                  ["Critical spikes", anomalies.filter((a) => a.level === "critical").length],
                ].map(([label, value]) => (
                  <div key={String(label)} className="rounded-lg border border-line bg-surface p-4">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-muted">{label}</p>
                    <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-slate-50">{value as number}</p>
                  </div>
                ))}
              </div>
            ),
          },
        ]}
      />

      {anomalies.length === 0 ? (
        <section className="flex h-56 flex-col items-center justify-center gap-2 rounded-lg border border-line bg-surface">
          <span aria-hidden className="text-3xl">🛡️</span>
          <p className="font-mono text-sm text-normal">No anomalies detected in this session</p>
          <p className="text-xs text-muted">
            Spikes typically appear within minutes during production ramp-up or equipment faults.
          </p>
        </section>
      ) : (
        <ul className="space-y-3">
          {anomalies.map((a) => (
            <li key={a.id}>
              <AnomalyAlert anomaly={a} unit={ENERGY_UNITS[a.energyType as EnergyType]} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
