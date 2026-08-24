"use client";

import { useMemo } from "react";
import { useRealtime } from "@/hooks/useRealtime";
import { KpiRow } from "@/components/dashboard/KpiRow";
import { TopConsumersTable } from "@/components/dashboard/TopConsumersTable";
import { AnomalyList } from "@/components/dashboard/AnomalyList";
import { TargetVsActual } from "@/components/dashboard/TargetVsActual";
import { TimeSeriesChart } from "@/components/widgets/TimeSeriesChart";
import { ConsumptionGauge } from "@/components/widgets/ConsumptionGauge";
import { ENERGY_COLORS, ENERGY_UNITS } from "@/lib/constants";
import type { EnergyType, HistoryPoint } from "@/lib/types";

const HOUR_MS = 3600_000;

export default function DashboardPage() {
  const { history, readings, meters, energyFilter } = useRealtime();

  const chartType: EnergyType =
    energyFilter === "all" ? "electricity" : energyFilter;

  const series = useMemo<HistoryPoint[]>(() => {
    const points = (history.get("M-EL-001") ?? []).slice(-24);
    return points;
  }, [history]);

  const mainMeter = meters.find((m) => m.id === "M-EL-001");
  const mainReading = readings.get("M-EL-001");
  const peakKw = mainMeter?.ratedCapacity ?? 2000;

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
            targetValue={820}
            energyType={chartType}
            title={`Main Incomer — Last 24 Hours (${ENERGY_UNITS[chartType]})`}
          />
          <TopConsumersTable />
        </div>
        <div className="space-y-4">
          <ConsumptionGauge
            currentKw={mainReading?.value ?? 0}
            peakKw={peakKw}
            energyType={chartType}
          />
          <TargetVsActual />
        </div>
      </div>

      <AnomalyList limit={3} />

      <p className="pt-2 font-mono text-[11px] text-muted">
        Data refreshed every 5 seconds · Anomaly rule: reading &gt; 150% of trailing 7-day average ·
        Colors: Electricity {ENERGY_COLORS.electricity} / Gas / Air / Water streams
      </p>
    </div>
  );
}
