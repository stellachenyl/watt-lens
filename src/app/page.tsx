"use client";

import { useMemo } from "react";
import { useRealtime } from "@/hooks/useRealtime";
import { KpiRow } from "@/components/dashboard/KpiRow";
import { TopConsumersTable } from "@/components/dashboard/TopConsumersTable";
import { AnomalyList } from "@/components/dashboard/AnomalyList";
import { TargetVsActual } from "@/components/dashboard/TargetVsActual";
import { TimeSeriesChart } from "@/components/widgets/TimeSeriesChart";
import { ConsumptionGauge } from "@/components/widgets/ConsumptionGauge";
import { ENERGY_COLORS, ENERGY_UNITS, TICK_INTERVAL_MS } from "@/lib/constants";
import type { EnergyType, HistoryPoint } from "@/lib/types";

const REPRESENTATIVE: Record<EnergyType, { meterId: string; target: number }> = {
  electricity: { meterId: "M-EL-001", target: 820 },
  gas: { meterId: "M-GA-001", target: 260 },
  compressed_air: { meterId: "M-CA-001", target: 680 },
  water: { meterId: "M-WA-001", target: 180 },
};

const HOUR_MS = 3600_000;

export default function DashboardPage() {
  const { history, readings, meters, energyFilter } = useRealtime();

  const chartType: EnergyType = energyFilter === "all" ? "electricity" : energyFilter;
  const representative = REPRESENTATIVE[chartType];

  const series = useMemo<HistoryPoint[]>(
    () => (history.get(representative.meterId) ?? []).slice(-24),
    [history, representative.meterId]
  );

  const focusMeter = meters.find((m) => m.id === representative.meterId);
  const focusReading = readings.get(representative.meterId);
  const peakKw = focusMeter?.ratedCapacity ?? 2000;

  return (
    <div className="space-y-4">
      <div className="flex items-baseline justify-between">
        <h1 className="text-xl font-bold text-slate-50">Operations Dashboard</h1>
        <p className="font-mono text-xs text-muted">
          Live telemetry · Shah Alam Plant 1 · {meters.length} sub-meters
        </p>
      </div>

      <KpiRow />

      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-2 space-y-4">
          <TimeSeriesChart
            series={series}
            targetValue={representative.target}
            energyType={chartType}
            title={`${focusMeter?.name ?? "Main Incomer"} — Last 24 Hours (${ENERGY_UNITS[chartType]})`}
          />
          <TopConsumersTable />
        </div>
        <div className="space-y-4">
          <ConsumptionGauge
            currentKw={focusReading?.value ?? 0}
            peakKw={peakKw}
            energyType={chartType}
          />
          <TargetVsActual />
        </div>
      </div>

      <AnomalyList limit={3} />

      <p className="pt-2 font-mono text-[11px] text-muted">
        Data refreshed every {TICK_INTERVAL_MS / 1000} seconds · Anomaly rule: reading &gt; 150% of trailing
        7-day average · Colors: Electricity {ENERGY_COLORS.electricity} / Gas / Air / Water streams
      </p>
    </div>
  );
}
