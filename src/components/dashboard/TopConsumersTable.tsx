"use client";

import { useMemo } from "react";
import { useRealtime } from "@/hooks/useRealtime";
import { ENERGY_COLORS, ENERGY_UNITS } from "@/lib/constants";
import { formatNumber } from "@/lib/format";

export function TopConsumersTable() {
  const { readings, meters } = useRealtime();

  const top5 = useMemo(() => {
    return Array.from(readings.values())
      .map((r) => ({ reading: r, meter: meters.find((m) => m.id === r.meterId) }))
      .filter((e): e is { reading: typeof e.reading; meter: NonNullable<typeof e.meter> } => Boolean(e.meter))
      .sort((a, b) => b.reading.value - a.reading.value)
      .slice(0, 5);
  }, [readings, meters]);

  const max = top5[0]?.reading.value ?? 1;

  return (
    <section className="rounded-lg border border-line bg-surface p-4 shadow-card">
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">
        Top 5 Highest-Consuming Machines
      </h3>
      {top5.length === 0 ? (
        <p className="flex h-32 items-center justify-center font-mono text-sm text-muted">
          Awaiting telemetry stream…
        </p>
      ) : (
        <table className="w-full text-sm">
          <caption className="sr-only">Five machines with the highest current consumption</caption>
          <thead>
            <tr className="border-b border-line text-left font-mono text-xs uppercase tracking-wider text-muted">
              <th scope="col" className="pb-2 pr-3 font-normal">#</th>
              <th scope="col" className="pb-2 px-3 font-normal">Machine / Meter</th>
              <th scope="col" className="pb-2 px-3 text-right font-normal">Current Draw</th>
              <th scope="col" className="pb-2 pl-3 font-normal" aria-hidden>Load Share</th>
            </tr>
          </thead>
          <tbody>
            {top5.map((entry, i) => {
              const share = (entry.reading.value / max) * 100;
              return (
                <tr key={entry.meter.id} className="border-b border-line/50 last:border-0 hover:bg-base/50">
                  <td className="py-2.5 pr-3 font-mono text-xs text-muted">{i + 1}</td>
                  <td className="px-3">
                    <p className="font-medium text-slate-200">{entry.meter.name}</p>
                    <p className="font-mono text-[11px] text-muted">{entry.meter.location}</p>
                  </td>
                  <td className="px-3 text-right font-mono tabular-nums text-slate-100">
                    {formatNumber(entry.reading.value)}
                    <span className="ml-1 text-xs" style={{ color: ENERGY_COLORS[entry.meter.energyType] }}>
                      {ENERGY_UNITS[entry.meter.energyType]}
                    </span>
                  </td>
                  <td className="pl-3">
                    <div
                      className="h-2 w-full overflow-hidden rounded-full bg-base"
                      role="meter"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.round(share)}
                      aria-label={`${entry.meter.name} load share ${share.toFixed(0)} percent of top consumer`}
                    >
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${share}%`, backgroundColor: ENERGY_COLORS[entry.meter.energyType] }}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </section>
  );
}
