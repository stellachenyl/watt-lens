"use client";

import { useId, useState } from "react";

export type PresetRange = "today" | "week" | "month" | "custom";

export interface CustomDateRange {
  from: string;
  to: string;
}

const PRESETS: Array<{ value: PresetRange; label: string }> = [
  { value: "today", label: "Today" },
  { value: "week", label: "This Week" },
  { value: "month", label: "This Month" },
  { value: "custom", label: "Custom" },
];

export interface DateRangePickerProps {
  value?: PresetRange;
  onChange?: (range: PresetRange, dates?: CustomDateRange) => void;
}

export function DateRangePicker({ value, onChange }: DateRangePickerProps) {
  const [internal, setInternal] = useState<PresetRange>("today");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const active = value ?? internal;
  const groupId = useId();

  function selectPreset(range: PresetRange) {
    setInternal(range);
    if (range !== "custom") onChange?.(range);
  }

  function emitCustom(nextFrom: string, nextTo: string) {
    onChange?.("custom", { from: nextFrom, to: nextTo });
  }

  return (
    <div role="group" aria-labelledby={groupId} className="flex flex-col gap-2">
      <span id={groupId} className="sr-only">
        Date range selector
      </span>
      <div className="flex overflow-hidden rounded-md border border-line" role="radiogroup">
        {PRESETS.map((p) => (
          <button
            key={p.value}
            type="button"
            role="radio"
            aria-checked={active === p.value}
            onClick={() => selectPreset(p.value)}
            className={`px-3 py-1.5 font-mono text-xs transition-colors focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent ${
              active === p.value ? "bg-accent/15 text-accent" : "text-muted hover:bg-surface hover:text-slate-200"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>
      {active === "custom" && (
        <div className="flex items-center gap-2">
          <input
            type="date"
            aria-label="Start date"
            value={from}
            onChange={(e) => {
              setFrom(e.target.value);
              emitCustom(e.target.value, to);
            }}
            className="rounded-md border border-line bg-base px-2 py-1.5 font-mono text-xs text-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
          />
          <span aria-hidden className="text-muted">→</span>
          <input
            type="date"
            aria-label="End date"
            value={to}
            onChange={(e) => {
              setTo(e.target.value);
              emitCustom(from, e.target.value);
            }}
            className="rounded-md border border-line bg-base px-2 py-1.5 font-mono text-xs text-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
          />
        </div>
      )}
    </div>
  );
}
