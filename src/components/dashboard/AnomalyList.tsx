"use client";

import { AnomalyAlert } from "@/components/widgets/AnomalyAlert";
import { Button } from "@/components/ui/Button";
import { useRealtime } from "@/hooks/useRealtime";

export function AnomalyList({ limit = 3 }: { limit?: number }) {
  const { anomalies } = useRealtime();
  const latest = anomalies.slice(0, limit);

  return (
    <section className="rounded-lg border border-line bg-surface p-4 shadow-card" aria-label="Recent anomaly alerts">
      <header className="mb-3 flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
          Anomaly Alerts — Last {limit}
        </h3>
        <Button variant="ghost" className="px-2 py-1 text-xs" onClick={() => (window.location.href = "/anomalies")}>
          View all →
        </Button>
      </header>
      {latest.length === 0 ? (
        <div className="flex h-40 flex-col items-center justify-center gap-2 rounded-md bg-base/60">
          <span aria-hidden className="text-2xl">✅</span>
          <p className="font-mono text-sm text-normal">All meters within expected bands</p>
          <p className="text-xs text-muted">Threshold: reading &gt; 150% of trailing 7-day average</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {latest.map((a) => (
            <li key={a.id}>
              <AnomalyAlert anomaly={a} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
