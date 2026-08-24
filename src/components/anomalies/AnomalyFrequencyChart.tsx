"use client";

import { useMemo } from "react";
import type { Anomaly } from "@/lib/types";

export interface AnomalyFrequencyChartProps {
  anomalies: Anomaly[];
  days?: number;
}

const DAY_MS = 86_400_000;

export default function AnomalyFrequencyChart({ anomalies, days = 30 }: AnomalyFrequencyChartProps) {
  const buckets = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const result: Array<{ label: string; iso: string; count: number; critical: number }> = [];
    for (let i = days - 1; i >= 0; i--) {
      const dayStart = today.getTime() - i * DAY_MS;
      const date = new Date(dayStart);
      const next = dayStart + DAY_MS;
      const inDay = anomalies.filter((a) => a.timestamp >= dayStart && a.timestamp < next);
      result.push({
        label: `${date.getDate()}/${date.getMonth() + 1}`,
        iso: date.toISOString().slice(0, 10),
        count: inDay.length,
        critical: inDay.filter((a) => a.level === "critical").length,
      });
    }
    return result;
  }, [anomalies, days]);

  const max = Math.max(...buckets.map((b) => b.count), 1);

  return (
    <section className="rounded-lg border border-line bg-surface p-4 shadow-card animate-fade-in-up">
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">
        Anomalies per Day — Last {days} Days
      </h3>
      <div
        role="img"
        aria-label={`Bar chart of anomaly counts per day over the last ${days} days`}
        className="flex h-36 items-end gap-[3px]"
      >
        {buckets.map((b) => (
          <div
            key={b.iso}
            title={`${b.iso}: ${b.count} anomalies (${b.critical} critical)`}
            className="group relative flex-1"
          >
            <div
              className={`w-full rounded-t-sm transition-colors ${b.critical > 0 ? "bg-critical/80" : b.count > 0 ? "bg-warning/70" : "bg-line"}`}
              style={{ height: `${Math.max((b.count / max) * 120, b.count > 0 ? 4 : 2)}px` }}
            />
          </div>
        ))}
      </div>
      <table className="sr-only">
        <caption>Anomalies per day, last {days} days</caption>
        <thead>
          <tr>
            <th scope="col">Date</th>
            <th scope="col">Anomalies</th>
            <th scope="col">Critical</th>
          </tr>
        </thead>
        <tbody>
          {buckets.map((b) => (
            <tr key={b.iso}>
              <td>{b.label}</td>
              <td>{b.count}</td>
              <td>{b.critical}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <dl className="mt-3 flex gap-4 border-t border-line pt-2 font-mono text-[10px] uppercase tracking-wider text-muted">
        <dt><span aria-hidden className="mr-1 inline-block h-1.5 w-3 rounded-sm bg-warning/70 align-middle" />Above Target</dt>
        <dd></dd>
        <dt><span aria-hidden className="mr-1 inline-block h-1.5 w-3 rounded-sm bg-critical/80 align-middle" />Contains Critical</dt>
      </dl>
    </section>
  );
}
