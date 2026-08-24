"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRealtime } from "@/hooks/useRealtime";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { AnomalyAlert } from "@/components/widgets/AnomalyAlert";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Input } from "@/components/ui/Input";
import { EmptyState } from "@/components/ui/EmptyState";
import { Tabs } from "@/components/ui/Tabs";
import type { AnomalyStatus, EnergyType } from "@/lib/types";

const MiniTimeSeries = dynamic(() => import("@/components/anomalies/MiniTimeSeries"), {
  ssr: false,
  loading: () => (
    <div role="status" aria-label="Loading spike context chart" className="h-40 rounded-md border border-line bg-base p-3">
      <div className="skeleton h-full w-full" />
    </div>
  ),
});

const AnomalyFrequencyChart = dynamic(() => import("@/components/anomalies/AnomalyFrequencyChart"), {
  ssr: false,
  loading: () => (
    <div role="status" aria-label="Loading frequency chart" className="h-56 rounded-lg border border-line bg-surface p-4">
      <div className="skeleton h-full w-full" />
    </div>
  ),
});

type SeverityFilter = "all" | "critical" | "above_target";

export default function AnomaliesPage() {
  const { anomalies, history, acknowledgeAnomaly, resolveAnomaly, meters } = useRealtime();
  const [severity, setSeverity] = useState<SeverityFilter>("all");
  const [status, setStatus] = useState<"all" | AnomalyStatus>("all");
  const [meterId, setMeterId] = useState("all");
  const [rangeDays, setRangeDays] = useState("7");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 300);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const cutoff = Date.now() - Number(rangeDays) * 86_400_000;
    return anomalies.filter((a) => {
      if (severity !== "all" && a.level !== severity) return false;
      if (status !== "all" && a.status !== status) return false;
      if (meterId !== "all" && a.meterId !== meterId) return false;
      if (a.timestamp < cutoff) return false;
      if (debouncedSearch &&
        !a.meterName.toLowerCase().includes(debouncedSearch.toLowerCase()) &&
        !a.meterId.toLowerCase().includes(debouncedSearch.toLowerCase())) return false;
      return true;
    });
  }, [anomalies, severity, status, meterId, rangeDays, debouncedSearch]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-50">Anomaly Detection Center</h1>
          <p className="font-mono text-xs text-muted">Rule: reading &gt; 150% of trailing 7-day average</p>
        </div>
        <Link
          href="/settings"
          className="rounded-md border border-line bg-surface px-3 py-2 font-mono text-xs text-slate-200 transition-colors hover:border-accent/50 hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
        >
          ⚙ Configure Detection Rules
        </Link>
      </div>

      <section aria-label="Anomaly filters" className="grid grid-cols-5 items-end gap-3 rounded-lg border border-line bg-surface p-4">
        <Input
          label="Search meter"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="M-EL-001 or Press…"
        />
        <Select
          label="Severity"
          value={severity}
          onChange={(e) => setSeverity(e.target.value as SeverityFilter)}
          options={[
            { value: "all", label: "All severities" },
            { value: "critical", label: "Critical spikes" },
            { value: "above_target", label: "Above target" },
          ]}
        />
        <Select
          label="Status"
          value={status}
          onChange={(e) => setStatus(e.target.value as typeof status)}
          options={[
            { value: "all", label: "All statuses" },
            { value: "active", label: "Active" },
            { value: "acknowledged", label: "Acknowledged" },
            { value: "resolved", label: "Resolved" },
          ]}
        />
        <Select
          label="Meter"
          value={meterId}
          onChange={(e) => setMeterId(e.target.value)}
          options={[{ value: "all", label: "All meters" }, ...meters.map((m) => ({ value: m.id, label: m.name }))]}
        />
        <Select
          label="Date range"
          value={rangeDays}
          onChange={(e) => setRangeDays(e.target.value)}
          options={[
            { value: "1", label: "Last 24 hours" },
            { value: "7", label: "Last 7 days" },
            { value: "30", label: "Last 30 days" },
          ]}
        />
      </section>

      <AnomalyFrequencyChart anomalies={anomalies} />

      <Tabs
        activeId={status === "all" ? "feed" : status}
        onChange={(id) => setStatus(id === "feed" ? "all" : (id as AnomalyStatus))}
        items={[
          { id: "feed", label: `All (${filtered.length})` },
          { id: "active", label: "Active" },
          { id: "acknowledged", label: "Acknowledged" },
          { id: "resolved", label: "Resolved" },
        ]}
      />

      {filtered.length === 0 ? (
        <EmptyState
          icon="✅"
          title={
            anomalies.length === 0
              ? "No anomalies detected. All consumption within normal parameters. ✅"
              : "No consumption data available for this date range."
          }
          description={
            anomalies.length === 0
              ? undefined
              : "Widen the date range or clear filters to see more results."
          }
        />
      ) : (
        <ul className="space-y-3">
          {filtered.map((a) => (
            <li key={a.id} className="space-y-2">
              <AnomalyAlert anomaly={a} />
              <div className="flex items-center gap-2 px-1">
                <Button
                  variant="secondary"
                  className="px-3 py-1 text-xs"
                  disabled={a.status !== "active"}
                  onClick={() => acknowledgeAnomaly(a.id)}
                >
                  Acknowledge
                </Button>
                <Button
                  variant="primary"
                  className="px-3 py-1 text-xs"
                  disabled={a.status === "resolved"}
                  onClick={() => resolveAnomaly(a.id)}
                >
                  Resolve
                </Button>
                <Button
                  variant="ghost"
                  className="px-3 py-1 text-xs"
                  aria-expanded={expandedId === a.id}
                  onClick={() => setExpandedId((cur) => (cur === a.id ? null : a.id))}
                >
                  {expandedId === a.id ? "Hide detail ▲" : "Show detail ▼"}
                </Button>
                <span className="ml-auto font-mono text-[11px] uppercase tracking-wider text-muted">
                  {(a.energyType as EnergyType).replace("_", " ")} stream
                </span>
              </div>
              {expandedId === a.id && (
                <MiniTimeSeries
                  history={history.get(a.meterId) ?? []}
                  spikeValue={a.value}
                  spikeTimestamp={a.timestamp}
                  energyType={a.energyType}
                />
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
