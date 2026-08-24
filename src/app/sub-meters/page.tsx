"use client";

import { useState } from "react";
import { useRealtime } from "@/hooks/useRealtime";
import { MeterCard } from "@/components/widgets/MeterCard";
import { SubMeterTree } from "@/components/widgets/SubMeterTree";

export default function SubMetersPage() {
  const { meters, readings, history, areas, lines, filteredMeters } = useRealtime();
  const [selected, setSelected] = useState<string | null>(null);

  const visible = filteredMeters;

  return (
    <div className="space-y-4">
      <div className="flex items-baseline justify-between">
        <h1 className="text-xl font-bold text-slate-50">Sub-Meter Inventory</h1>
        <p className="font-mono text-xs text-muted">
          {visible.length} of {meters.length} meters shown
        </p>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div className="col-span-3">
          {visible.length === 0 ? (
            <p className="flex h-64 items-center justify-center rounded-lg border border-line bg-surface font-mono text-sm text-muted">
              No meters match the current energy filter.
            </p>
          ) : (
            <div className="grid grid-cols-3 gap-4">
              {visible.map((meter) => (
                <MeterCard
                  key={meter.id}
                  meter={meter}
                  reading={readings.get(meter.id)}
                  history={history.get(meter.id) ?? []}
                />
              ))}
            </div>
          )}
        </div>
        <div className="max-h-[calc(100vh-12rem)] overflow-y-auto">
          <SubMeterTree
            plantName="Shah Alam Plant 1"
            areas={areas}
            lines={lines}
            meters={meters}
            selectedMeterId={selected}
            onSelectMeter={(id) => setSelected((cur) => (cur === id ? null : id))}
          />
          <p className="mt-2 px-1 font-mono text-[10px] leading-relaxed text-muted">
            Select a machine to highlight its meter card. Hierarchy: Plant → Area → Line → Machine.
          </p>
        </div>
      </div>
    </div>
  );
}
