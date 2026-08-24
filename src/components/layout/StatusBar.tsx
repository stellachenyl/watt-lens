"use client";

import { useRealtime } from "@/hooks/useRealtime";
import { TARIFFS, TICK_INTERVAL_MS } from "@/lib/constants";
import { formatTimestamp } from "@/lib/format";

export function StatusBar() {
  const { meters, lastSync, plantId } = useRealtime();
  const online = meters.filter((m) => m.online).length;
  const offline = meters.length - online;

  return (
    <footer
      role="contentinfo"
      aria-label="System status bar"
      className="flex h-9 shrink-0 items-center gap-6 border-t border-line bg-surface px-4 font-mono text-[11px] text-muted"
    >
      <span>
        Meters monitored: <strong className="text-slate-200">{meters.length}</strong>
      </span>
      <span aria-label={`${online} meters online`}>
        <span aria-hidden className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-normal" />
        Online: <strong className="text-normal">{online}</strong>
      </span>
      <span aria-label={`${offline} meters offline`}>
        <span aria-hidden className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-critical" />
        Offline: <strong className={offline > 0 ? "text-critical" : "text-slate-200"}>{offline}</strong>
      </span>
      <span>
        Last sync:{" "}
        <strong className="text-slate-200 tabular-nums">
          {lastSync ? formatTimestamp(lastSync) : "—"}
        </strong>{" "}
        (every {TICK_INTERVAL_MS / 1000}s)
      </span>
      <span className="ml-auto">
        Tariff — Peak: <strong className="text-warning">{TARIFFS.currency} {TARIFFS.peakRate.toFixed(2)}/kWh</strong>
        {" | "}Off-Peak: <strong className="text-air">{TARIFFS.currency} {TARIFFS.offPeakRate.toFixed(2)}/kWh</strong>
      </span>
      <span className="hidden xl:inline">Plant: {plantId === "plant-shah-alam" ? "Shah Alam 1" : "Klang 2"}</span>
    </footer>
  );
}
