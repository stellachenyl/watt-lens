"use client";

import { useRealtime } from "@/hooks/useRealtime";
import { useAnimatedValue } from "@/hooks/useAnimatedValue";
import { useThrottledValue } from "@/hooks/useThrottledValue";
import { DateRangePicker } from "@/components/ui/DateRangePicker";
import { Select } from "@/components/ui/Select";
import { ENERGY_COLORS, TICK_INTERVAL_MS } from "@/lib/constants";
import { formatNumber } from "@/lib/format";

const ENERGY_TABS = [
  { id: "all", label: "All" },
  { id: "electricity", label: "Electricity" },
  { id: "gas", label: "Gas" },
  { id: "compressed_air", label: "Compressed Air" },
  { id: "water", label: "Water" },
] as const;

export function Header() {
  const {
    plantId,
    setPlantId,
    energyFilter,
    setEnergyFilter,
    totalRate,
    anomalies,
    meters,
  } = useRealtime();

  const activeCount = anomalies.length;
  const criticalCount = anomalies.filter((a) => a.level === "critical").length;
  const onlinePct = (meters.filter((m) => m.online).length / Math.max(meters.length, 1)) * 100;

  return (
    <header className="flex h-16 shrink-0 items-center gap-4 border-b border-line bg-surface px-4">
      <div className="flex items-center gap-2 pr-2">
        <span aria-hidden className="text-xl">⚡</span>
        <span className="text-lg font-bold tracking-tight text-slate-50">
          Watt<span className="text-accent">Lens</span>
        </span>
      </div>

      <Select
        aria-label="Select plant"
        value={plantId}
        onChange={(e) => setPlantId(e.target.value)}
        options={[
          { value: "plant-shah-alam", label: "Shah Alam Plant 1" },
          { value: "plant-klang", label: "Klang Plant 2" },
        ]}
        className="w-52"
      />

      <nav role="tablist" aria-label="Energy type filter" className="flex overflow-hidden rounded-md border border-line">
        {ENERGY_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={energyFilter === tab.id}
            onClick={() => setEnergyFilter(tab.id)}
            className={`px-3 py-1.5 font-mono text-xs transition-colors focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent ${
              energyFilter === tab.id ? "bg-accent/15 text-accent" : "text-muted hover:bg-base hover:text-slate-200"
            }`}
          >
            {tab.id === "all" ? null : (
              <span
                aria-hidden
                className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full align-middle"
                style={{ backgroundColor: ENERGY_COLORS[tab.id as keyof typeof ENERGY_COLORS] }}
              />
            )}
            {tab.label}
          </button>
        ))}
      </nav>

      <DateRangePicker />

      <div className="ml-auto flex items-center gap-5">
        <div className="text-right">
          <p className="font-mono text-[10px] uppercase tracking-wider text-muted">Live Total Draw</p>
          <AnimatedTotal totalRate={totalRate} />
        </div>

        <div className="hidden text-right lg:block">
          <p className="font-mono text-[10px] uppercase tracking-wider text-muted">Meter Uptime</p>
          <p className="font-mono text-sm tabular-nums text-normal">{onlinePct.toFixed(0)}%</p>
        </div>

        <button
          type="button"
          aria-label={`Alerts: ${activeCount} active${criticalCount > 0 ? `, ${criticalCount} critical` : ""}`}
          className="relative rounded-md border border-line bg-base p-2 text-slate-300 transition-colors hover:border-warning/60 hover:text-warning focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
        >
          <span aria-hidden className="text-lg leading-none">🔔</span>
          {activeCount > 0 && (
            <span
              className={`absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full px-1 font-mono text-[10px] font-bold ${
                criticalCount > 0 ? "bg-critical text-white" : "bg-warning text-base"
              }`}
            >
              {activeCount}
            </span>
          )}
        </button>
      </div>

      <span className="sr-only">
        {activeCount > 0
          ? `${activeCount} active alerts`
          : "All meters nominal"}
      </span>
    </header>
  );
}

function AnimatedTotal({ totalRate }: { totalRate: number }) {
  const animated = useAnimatedValue(totalRate);
  const announced = useThrottledValue(totalRate, 10_000);

  return (
    <>
      <p
        className="font-mono text-lg font-bold tabular-nums text-slate-50"
        role="status"
        aria-live="off"
        aria-label={`Total consumption ${formatNumber(totalRate)} units, updating every ${TICK_INTERVAL_MS / 1000} seconds`}
      >
        <span aria-hidden>{formatNumber(animated)}</span>
        <span className="ml-1 text-xs font-normal text-muted">u · every {TICK_INTERVAL_MS / 1000}s</span>
      </p>
      <span role="status" aria-live="polite" className="sr-only">
        Total plant draw {formatNumber(announced)} units
      </span>
    </>
  );
}
