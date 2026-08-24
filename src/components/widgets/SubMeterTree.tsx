"use client";

import { useState } from "react";
import { ENERGY_COLORS } from "@/lib/constants";
import type { Area, Line, Meter } from "@/lib/types";

export interface SubMeterTreeProps {
  plantName: string;
  areas: Area[];
  lines: Line[];
  meters: Meter[];
  selectedMeterId?: string | null;
  onSelectMeter?: (meterId: string) => void;
}

export function SubMeterTree({
  plantName,
  areas,
  lines,
  meters,
  selectedMeterId,
  onSelectMeter,
}: SubMeterTreeProps) {
  const [openAreas, setOpenAreas] = useState<Set<string>>(() => new Set(areas.map((a) => a.id)));
  const [openLines, setOpenLines] = useState<Set<string>>(new Set());

  function toggle(setter: typeof setOpenAreas, id: string) {
    setter((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <nav aria-label="Sub-meter hierarchy" className="rounded-lg border border-line bg-surface p-3 shadow-card">
      <ul role="tree" aria-label="Plant meter structure" className="select-none text-sm">
        <li role="treeitem" aria-expanded="true" aria-selected={false}>
          <span className="flex items-center gap-2 rounded px-2 py-1.5 font-semibold text-slate-100">
            <span aria-hidden>🏭</span> {plantName}
          </span>
          <ul role="group">
            {areas.map((area) => {
              const areaOpen = openAreas.has(area.id);
              const areaMeters = meters.filter((m) => m.areaId === area.id && !m.lineId);
              const areaLines = lines.filter((l) => l.areaId === area.id);
              const hasChildren = areaMeters.length > 0 || areaLines.length > 0;
              return (
                <li key={area.id} role="treeitem" aria-expanded={areaOpen} aria-selected={false}>
                  <button
                    type="button"
                    onClick={() => toggle(setOpenAreas, area.id)}
                    className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-slate-300 hover:bg-surfaceHover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
                  >
                    <span aria-hidden className={`text-[10px] text-muted transition-transform ${areaOpen ? "rotate-90" : ""}`}>
                      ▶
                    </span>
                    🏗️
                    <span>{area.name}</span>
                    {!hasChildren && <span className="ml-auto font-mono text-[10px] text-muted">no meters</span>}
                  </button>
                  {areaOpen && (
                    <ul role="group" className="ml-4 border-l border-line pl-2">
                      {areaMeters.map((m) => (
                        <LeafMeter
                          key={m.id}
                          meter={m}
                          selected={m.id === selectedMeterId}
                          onSelect={onSelectMeter}
                        />
                      ))}
                      {areaLines.map((line) => {
                        const lineOpen = openLines.has(line.id);
                        const lineMeters = meters.filter((m) => m.lineId === line.id);
                        return (
                          <li key={line.id} role="treeitem" aria-expanded={lineOpen} aria-selected={false}>
                            <button
                              type="button"
                              onClick={() => toggle(setOpenLines, line.id)}
                              className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-slate-400 hover:bg-surfaceHover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
                            >
                              <span aria-hidden className={`text-[10px] text-muted transition-transform ${lineOpen ? "rotate-90" : ""}`}>
                                ▶
                              </span>
                              ⚙️
                              <span>{line.name}</span>
                              <span className="ml-auto font-mono text-[10px] text-muted">{lineMeters.length}</span>
                            </button>
                            {lineOpen && (
                              <ul role="group" className="ml-4 border-l border-line pl-2">
                                {lineMeters.map((m) => (
                                  <LeafMeter
                                    key={m.id}
                                    meter={m}
                                    selected={m.id === selectedMeterId}
                                    onSelect={onSelectMeter}
                                  />
                                ))}
                              </ul>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </li>
      </ul>
    </nav>
  );
}

function LeafMeter({
  meter,
  selected,
  onSelect,
}: {
  meter: Meter;
  selected: boolean;
  onSelect?: (id: string) => void;
}) {
  return (
    <li role="treeitem" aria-selected={selected}>
      <button
        type="button"
        onClick={() => onSelect?.(meter.id)}
        aria-current={selected || undefined}
        className={`flex w-full items-center gap-2 rounded px-2 py-1.5 text-left transition-colors hover:bg-surfaceHover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent ${
          selected ? "bg-accent/10 text-accent" : "text-slate-400"
        }`}
      >
        <span
          aria-hidden
          className="h-2 w-2 shrink-0 rounded-full"
          style={{ backgroundColor: ENERGY_COLORS[meter.energyType] }}
        />
        <span className="truncate">{meter.name}</span>
        {!meter.online && <span className="ml-auto font-mono text-[10px] uppercase text-critical">offline</span>}
      </button>
    </li>
  );
}

