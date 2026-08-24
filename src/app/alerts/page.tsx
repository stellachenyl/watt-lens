"use client";

import { useMemo, useRef, useState } from "react";
import { useAlerts } from "@/hooks/useAlerts";
import { useRealtime } from "@/hooks/useRealtime";
import { useConfig } from "@/hooks/useConfig";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Toggle } from "@/components/ui/Toggle";
import { EmptyState } from "@/components/ui/EmptyState";
import type { AlertRule, EnergyType } from "@/lib/types";

const ROW_HEIGHT = 52;
const VIEWPORT_HEIGHT = 336;

export default function AlertsPage() {
  const { meters } = useRealtime();
  const { config, updateConfig } = useConfig();
  const { rules, addRule, updateRule, removeRule, toggleRule, history } = useAlerts();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const meterOptions = [
    { value: "any", label: "Any meter" },
    ...meters.map((m) => ({ value: m.id, label: `${m.name} (${m.id})` })),
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-50">Alert Configuration</h1>
          <p className="font-mono text-xs text-muted">{rules.filter((r) => r.enabled).length} of {rules.length} rules enabled</p>
        </div>
        <Button onClick={() => { setShowForm((s) => !s); setEditingId(null); }} aria-expanded={showForm}>
          {showForm ? "Close Form" : "+ New Alert Rule"}
        </Button>
      </div>

      {showForm && (
        <RuleForm
          key={editingId ?? "new"}
          initial={editingId ? rules.find((r) => r.id === editingId) : undefined}
          meterOptions={meterOptions}
          onSubmit={(rule) => {
            if (editingId) {
              updateRule(editingId, rule);
            } else {
              addRule(rule);
            }
            setShowForm(false);
            setEditingId(null);
          }}
          onCancel={() => { setShowForm(false); setEditingId(null); }}
        />
      )}

      <section aria-label="Alert rules" className="rounded-lg border border-line bg-surface p-4 shadow-card animate-fade-in-up">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">Alert Rules</h2>
        {rules.length === 0 ? (
          <EmptyState
            icon="🔕"
            title="No alert rules set."
            description="Configure alerts to be notified of consumption spikes."
            action={<Button className="mt-2" onClick={() => setShowForm(true)}>Create your first rule</Button>}
          />
        ) : (
          <table className="w-full text-sm">
            <caption className="sr-only">Configured alert rules</caption>
            <thead>
              <tr className="border-b border-line text-left font-mono text-xs uppercase tracking-wider text-muted">
                <th scope="col" className="pb-2 font-normal">Enabled</th>
                <th scope="col" className="pb-2 px-3 font-normal">Name</th>
                <th scope="col" className="pb-2 px-3 font-normal">Condition</th>
                <th scope="col" className="pb-2 px-3 font-normal">Severity</th>
                <th scope="col" className="pb-2 px-3 font-normal">Channel</th>
                <th scope="col" className="pb-2 pl-3 text-right font-normal">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rules.map((rule) => (
                <tr key={rule.id} className={`border-b border-line/50 last:border-0 ${rule.enabled ? "" : "opacity-50"}`}>
                  <td className="py-2.5 pr-3">
                    <Toggle checked={rule.enabled} onChange={() => toggleRule(rule.id)} label={`Enable ${rule.name}`} />
                  </td>
                  <td className="px-3 font-medium text-slate-200">{rule.name}</td>
                  <td className="px-3 font-mono text-xs text-slate-300">
                    {describeCondition(rule)}
                  </td>
                  <td className="px-3">
                    <span
                      className={`rounded px-1.5 py-0.5 font-mono text-[10px] uppercase ${
                        rule.severity === "critical" ? "bg-critical/10 text-critical" : "bg-warning/10 text-warning"
                      }`}
                    >
                      {rule.severity === "critical" ? "❗ critical" : "⚠ warning"}
                    </span>
                  </td>
                  <td className="px-3 font-mono text-xs uppercase text-muted">{rule.channel.replace("_", "-")}</td>
                  <td className="pl-3 text-right">
                    <Button variant="ghost" className="px-2 py-1 text-xs" onClick={() => { setEditingId(rule.id); setShowForm(true); }}>
                      Edit
                    </Button>
                    <Button variant="ghost" className="ml-1 px-2 py-1 text-xs hover:text-critical" onClick={() => removeRule(rule.id)}>
                      Delete
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <EscalationSettings
        minutes={config.escalationMinutes}
        target={config.escalationTarget}
        onChange={(minutes, target) => updateConfig({ escalationMinutes: minutes, escalationTarget: target })}
      />

      <AlertHistory records={history} />
    </div>
  );
}

function describeCondition(rule: AlertRule): string {
  const scope = rule.meterId === "any" ? "any meter" : rule.meterId;
  const stream = rule.energyType === "any" ? "" : ` ${rule.energyType.replace("_", " ")}`;
  return `${scope}${stream}: ${rule.condition} ${rule.threshold}`;
}

interface RuleFormProps {
  initial?: AlertRule;
  meterOptions: Array<{ value: string; label: string }>;
  onSubmit: (rule: Omit<AlertRule, "id">) => void;
  onCancel: () => void;
}

function RuleForm({ initial, meterOptions, onSubmit, onCancel }: RuleFormProps) {
  const [name, setName] = useState(initial?.name ?? "");
  const [meterId, setMeterId] = useState(initial?.meterId ?? "any");
  const [energyType, setEnergyType] = useState<EnergyType | "any">(initial?.energyType ?? "any");
  const [threshold, setThreshold] = useState(initial ? String(initial.threshold) : "");
  const [condition, setCondition] = useState<"above" | "below">(initial?.condition ?? "above");
  const [severity, setSeverity] = useState<"warning" | "critical">(initial?.severity ?? "warning");
  const [channel, setChannel] = useState<AlertRule["channel"]>(initial?.channel ?? "in_app");
  const [errors, setErrors] = useState<{ name?: string; threshold?: string }>({});

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors: typeof errors = {};
    if (!name.trim()) nextErrors.name = "Rule name is required.";
    const parsed = Number(threshold);
    if (threshold === "" || !Number.isFinite(parsed)) nextErrors.threshold = "Threshold must be a number.";
    else if (parsed <= 0) nextErrors.threshold = "Threshold must be a positive number.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    onSubmit({
      name: name.trim(),
      meterId,
      energyType,
      threshold: parsed,
      condition,
      severity,
      channel,
      enabled: true,
    });
    setName("");
    setThreshold("");
  }

  return (
    <form
      noValidate
      aria-label="New alert rule form"
      onSubmit={submit}
      className="grid grid-cols-6 items-start gap-3 rounded-lg border border-accent/30 bg-surface p-4 animate-fade-in-up"
    >
      <div className="col-span-2">
        <Input
          label="Rule name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "rule-name-error" : undefined}
        />
        {errors.name && (
          <p id="rule-name-error" role="alert" className="mt-1 text-xs text-critical">{errors.name}</p>
        )}
      </div>
      <Select label="Meter" value={meterId} onChange={(e) => setMeterId(e.target.value)} options={meterOptions} />
      <Select
        label="Stream"
        value={energyType}
        onChange={(e) => setEnergyType(e.target.value as EnergyType | "any")}
        options={[
          { value: "any", label: "All streams" },
          { value: "electricity", label: "Electricity" },
          { value: "gas", label: "Gas" },
          { value: "compressed_air", label: "Compressed Air" },
          { value: "water", label: "Water" },
        ]}
      />
      <div>
        <Input
          label="Threshold"
          type="number"
          step="any"
          min={0}
          value={threshold}
          onChange={(e) => setThreshold(e.target.value)}
          aria-invalid={Boolean(errors.threshold)}
          aria-describedby={errors.threshold ? "rule-threshold-error" : undefined}
        />
        {errors.threshold && (
          <p id="rule-threshold-error" role="alert" className="mt-1 text-xs text-critical">{errors.threshold}</p>
        )}
      </div>
      <Select
        label="Condition"
        value={condition}
        onChange={(e) => setCondition(e.target.value as "above" | "below")}
        options={[
          { value: "above", label: "Above" },
          { value: "below", label: "Below" },
        ]}
      />
      <Select
        label="Severity"
        value={severity}
        onChange={(e) => setSeverity(e.target.value as "warning" | "critical")}
        options={[
          { value: "warning", label: "⚠ Warning" },
          { value: "critical", label: "❗ Critical" },
        ]}
      />
      <Select
        label="Notify via"
        value={channel}
        onChange={(e) => setChannel(e.target.value as AlertRule["channel"])}
        options={[
          { value: "in_app", label: "In-app banner" },
          { value: "email", label: "Email" },
          { value: "sms", label: "SMS" },
        ]}
      />
      <div className="col-span-2 flex gap-2 pt-5">
        <Button type="submit">Save Rule</Button>
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}

function EscalationSettings({
  minutes,
  target,
  onChange,
}: {
  minutes: number;
  target: "facility_manager" | "energy_team" | "plant_head";
  onChange: (minutes: number, target: "facility_manager" | "energy_team" | "plant_head") => void;
}) {
  const [draftMinutes, setDraftMinutes] = useState(String(minutes));
  const [error, setError] = useState<string | null>(null);

  function apply() {
    const parsed = Number(draftMinutes);
    if (!Number.isFinite(parsed) || parsed <= 0 || !Number.isInteger(parsed)) {
      setError("Escalation delay must be a positive whole number of minutes.");
      return;
    }
    setError(null);
    onChange(parsed, target);
  }

  return (
    <section aria-label="Escalation settings" className="rounded-lg border border-line bg-surface p-4 shadow-card animate-fade-in-up">
      <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">Escalation</h2>
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <Input
            label="If not acknowledged within (minutes)"
            type="number"
            min={1}
            value={draftMinutes}
            onChange={(e) => setDraftMinutes(e.target.value)}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "escalation-error" : undefined}
            className="w-40"
          />
          {error && (
            <p id="escalation-error" role="alert" className="mt-1 text-xs text-critical">{error}</p>
          )}
        </div>
        <Select
          label="Escalate to"
          value={target}
          onChange={(e) => onChange(Number(draftMinutes) || minutes, e.target.value as typeof target)}
          options={[
            { value: "facility_manager", label: "Facility Manager" },
            { value: "energy_team", label: "Energy Team Lead" },
            { value: "plant_head", label: "Plant Head" },
          ]}
        />
        <Button variant="secondary" className="mb-0.5" onClick={apply}>Apply Escalation Policy</Button>
      </div>
    </section>
  );
}

function AlertHistory({ records }: { records: Array<{ id: string; ruleName: string; meterName: string; timestamp: number; value: number; threshold: number; severity: "warning" | "critical"; acknowledged: boolean }> }) {
  const [scrollTop, setScrollTop] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  const start = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - 2);
  const visibleCount = Math.ceil(VIEWPORT_HEIGHT / ROW_HEIGHT) + 4;
  const end = Math.min(records.length, start + visibleCount);
  const windowed = records.slice(start, end);

  if (records.length === 0) {
    return (
      <EmptyState
        icon="📜"
        title="No alerts triggered yet this session."
        description="Triggered alerts appear here as the anomaly engine fires."
      />
    );
  }

  return (
    <section aria-label="Alert history" className="rounded-lg border border-line bg-surface p-4 shadow-card animate-fade-in-up">
      <h2 className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted">
        Alert History — Last Triggered ({records.length})
      </h2>
      <p className="mb-2 font-mono text-[10px] text-muted">Scrollable · virtualized for large histories</p>
      <div
        ref={listRef}
        role="region"
        aria-label="Scrollable alert history"
        tabIndex={0}
        className="overflow-y-auto rounded-md border border-line"
        style={{ height: VIEWPORT_HEIGHT }}
        onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
      >
        <div style={{ height: records.length * ROW_HEIGHT, position: "relative" }}>
          {windowed.map((record, i) => {
            const index = start + i;
            return (
              <div
                key={record.id}
                style={{ position: "absolute", top: index * ROW_HEIGHT, left: 0, right: 0, height: ROW_HEIGHT }}
                className="flex items-center gap-3 border-b border-line/50 px-3 last:border-0"
              >
                <span
                  role="img"
                  aria-label={`${record.severity} severity`}
                  className={`text-sm ${record.severity === "critical" ? "text-critical" : "text-warning"}`}
                >
                  {record.severity === "critical" ? "❗" : "⚠"}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm text-slate-200">{record.ruleName}</p>
                  <p className="font-mono text-[11px] text-muted">{record.meterName}</p>
                </div>
                <span className="ml-auto font-mono text-xs tabular-nums text-slate-300">
                  {record.value.toFixed(1)} / thr {record.threshold}
                </span>
                <span
                  className={`rounded px-1.5 py-0.5 font-mono text-[10px] uppercase ${
                    record.acknowledged ? "bg-air/10 text-air" : "bg-warning/10 text-warning"
                  }`}
                >
                  {record.acknowledged ? "acknowledged" : "active"}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
