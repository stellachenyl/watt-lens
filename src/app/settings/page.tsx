"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select, type SelectOption } from "@/components/ui/Select";
import { Tabs } from "@/components/ui/Tabs";
import { Toggle } from "@/components/ui/Toggle";
import { useToast } from "@/components/ui/Toast";
import { EmptyState } from "@/components/ui/EmptyState";
import { useConfig } from "@/hooks/useConfig";
import { useRealtime } from "@/hooks/useRealtime";
import { ENERGY_COLORS, ENERGY_LABELS, TARIFFS } from "@/lib/constants";
import type { AppConfig, EnergyType } from "@/lib/types";

type TabId = "tariff" | "carbon" | "meters" | "notifications";

export default function SettingsPage() {
  return (
    <div className="max-w-4xl space-y-4">
      <h1 className="text-xl font-bold text-slate-50">Settings</h1>
      <Tabs
        items={[
          { id: "tariff", label: "Tariff & Peak Hours", content: <TariffPanel /> },
          { id: "carbon", label: "Carbon & Production", content: <CarbonPanel /> },
          { id: "meters", label: "Meter Management", content: <MeterPanel /> },
          { id: "notifications", label: "Notifications & Data", content: <NotificationsPanel /> },
        ]}
      />
    </div>
  );
}

function usePositiveNumber(initial: number) {
  const [value, setValue] = useState(String(initial));
  const [error, setError] = useState<string | null>(null);
  const parsed = Number(value);
  const valid = value !== "" && Number.isFinite(parsed) && parsed > 0;
  function onChange(raw: string) {
    setValue(raw);
    const n = Number(raw);
    if (raw === "" || !Number.isFinite(n)) setError("Must be a number.");
    else if (n <= 0) setError("Must be a positive number.");
    else setError(null);
  }
  return { value, error, valid, parsed, onChange };
}

function TariffPanel() {
  const { config, updateConfig } = useConfig();
  const { toast } = useToast();
  const peak = usePositiveNumber(config.tariffPeak);
  const offPeak = usePositiveNumber(config.tariffOffPeak);
  const gas = usePositiveNumber(config.gasRate);
  const water = usePositiveNumber(config.waterRate);
  const air = usePositiveNumber(config.airRate);
  const [start, setStart] = useState(config.peakHoursStart);
  const [end, setEnd] = useState(config.peakHoursEnd);
  const timeValid = start < end;
  const allValid =
    peak.valid && offPeak.valid && gas.valid && water.valid && air.valid && timeValid;

  function save() {
    if (!allValid) {
      toast("critical", "Cannot save settings", "Fix the highlighted fields first.");
      return;
    }
    updateConfig({
      tariffPeak: peak.parsed,
      tariffOffPeak: offPeak.parsed,
      gasRate: gas.parsed,
      waterRate: water.parsed,
      airRate: air.parsed,
      peakHoursStart: start,
      peakHoursEnd: end,
    });
    toast("success", "Tariff settings saved", `Peak RM${peak.parsed.toFixed(2)} · Off-Peak RM${offPeak.parsed.toFixed(2)}`);
  }

  return (
    <form
      noValidate
      aria-label="Tariff and peak hours settings"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      className="space-y-5 rounded-lg border border-line bg-surface p-5 animate-fade-in-up"
    >
      <fieldset className="grid grid-cols-2 gap-4">
        <legend className="mb-2 font-mono text-xs uppercase tracking-wider text-muted">Electricity Tariff (RM/kWh)</legend>
        <RateField label="Peak rate" state={peak} errorId="peak-error" />
        <RateField label="Off-peak rate" state={offPeak} errorId="offpeak-error" />
        {offPeak.valid && peak.valid && peak.parsed <= offPeak.parsed && (
          <p role="alert" className="col-span-2 text-xs text-warning">
            Note: peak rate is normally higher than off-peak — verify before saving.
          </p>
        )}
      </fieldset>

      <fieldset className="grid grid-cols-3 gap-4">
        <legend className="mb-2 font-mono text-xs uppercase tracking-wider text-muted">Utility Rates</legend>
        <RateField label="Gas (RM/m³)" state={gas} errorId="gas-error" />
        <RateField label="Water (RM/m³)" state={water} errorId="water-error" />
        <RateField label="Compressed air (RM/m³)" state={air} errorId="air-error" />
      </fieldset>

      <fieldset className="flex flex-wrap items-end gap-4">
        <legend className="mb-2 w-full font-mono text-xs uppercase tracking-wider text-muted">Peak Hours Window</legend>
        <Input label="Peak start" type="time" value={start} onChange={(e) => setStart(e.target.value)} className="w-36" />
        <span aria-hidden className="pb-2 text-muted">→</span>
        <div>
          <Input
            label="Peak end"
            type="time"
            value={end}
            onChange={(e) => setEnd(e.target.value)}
            aria-invalid={!timeValid}
            aria-describedby={timeValid ? undefined : "peak-window-error"}
            className="w-36"
          />
          {!timeValid && (
            <p id="peak-window-error" role="alert" className="mt-1 text-xs text-critical">
              Peak end must be after start.
            </p>
          )}
        </div>
      </fieldset>

      <p className="border-t border-line pt-3 font-mono text-[11px] text-muted">
        Default schedule source: TNB E2 — Peak {TARIFFS.currency}{config.tariffPeak.toFixed(2)} / Off-Peak {TARIFFS.currency}{config.tariffOffPeak.toFixed(2)} per kWh.
      </p>
      <SaveBar />
    </form>
  );
}

interface RateState {
  value: string;
  error: string | null;
  valid: boolean;
  onChange: (v: string) => void;
}

function RateField({ label, state, errorId }: { label: string; state: RateState; errorId: string }) {
  return (
    <div>
      <Input
        label={label}
        type="number"
        step="any"
        min={0}
        value={state.value}
        onChange={(e) => state.onChange(e.target.value)}
        aria-invalid={!state.valid}
        aria-describedby={state.error ? errorId : undefined}
      />
      {state.error && (
        <p id={errorId} role="alert" className="mt-1 text-xs text-critical">{state.error}</p>
      )}
    </div>
  );
}

function CarbonPanel() {
  const { config, updateConfig } = useConfig();
  const { toast } = useToast();
  const factors = Object.keys(ENERGY_LABELS) as EnergyType[];
  const [draft, setDraft] = useState<Record<EnergyType, string>>({
    electricity: String(config.emissionFactors.electricity),
    gas: String(config.emissionFactors.gas),
    compressed_air: String(config.emissionFactors.compressed_air),
    water: String(config.emissionFactors.water),
  });
  const [units, setUnits] = useState(String(config.unitsProducedToday));
  const unitsParsed = Number(units);
  const unitsValid = units !== "" && Number.isInteger(unitsParsed) && unitsParsed >= 0;

  const factorStates = factors.map((type) => {
    const n = Number(draft[type]);
    return { type, valid: draft[type] !== "" && Number.isFinite(n) && n >= 0 };
  });
  const allValid = unitsValid && factorStates.every((f) => f.valid);

  function save() {
    if (!allValid) {
      toast("critical", "Cannot save carbon settings", "Emission factors must be non-negative numbers.");
      return;
    }
    updateConfig({
      emissionFactors: {
        electricity: Number(draft.electricity),
        gas: Number(draft.gas),
        compressed_air: Number(draft.compressed_air),
        water: Number(draft.water),
      },
      unitsProducedToday: unitsParsed,
    });
    toast("success", "Carbon & production settings saved");
  }

  return (
    <form
      noValidate
      aria-label="Carbon emission and production settings"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      className="space-y-5 rounded-lg border border-line bg-surface p-5 animate-fade-in-up"
    >
      <fieldset className="grid grid-cols-2 gap-4">
        <legend className="mb-2 font-mono text-xs uppercase tracking-wider text-muted">
          Emission Factors (kg CO₂e per unit)
        </legend>
        {factorStates.map(({ type, valid }) => (
          <div key={type}>
            <Input
              label={ENERGY_LABELS[type]}
              type="number"
              step="any"
              min={0}
              value={draft[type]}
              onChange={(e) => setDraft((prev) => ({ ...prev, [type]: e.target.value }))}
              aria-invalid={!valid}
            />
            <p className="mt-0.5 font-mono text-[10px] text-muted">current: {config.emissionFactors[type].toFixed(3)}</p>
            {!valid && <p role="alert" className="text-xs text-critical">Factor must be ≥ 0.</p>}
          </div>
        ))}
      </fieldset>

      <div className="max-w-xs">
        <Input
          label="Units produced today (for intensity KPI)"
          type="number"
          min={0}
          value={units}
          onChange={(e) => setUnits(e.target.value)}
          aria-invalid={!unitsValid}
          aria-describedby={unitsValid ? undefined : "units-error"}
        />
        {!unitsValid && (
          <p id="units-error" role="alert" className="mt-1 text-xs text-critical">
            Must be a whole number ≥ 0.
          </p>
        )}
      </div>
      <SaveBar />
    </form>
  );
}

function MeterPanel() {
  const { meters, addMeter, removeMeter, updateMeter } = useRealtime();
  const { toast } = useToast();
  const areas = Array.from(new Set(meters.map((m) => m.areaId)));
  const [name, setName] = useState("");
  const [areaId, setAreaId] = useState(areas[0] ?? "");
  const [energyType, setEnergyType] = useState<EnergyType>("electricity");
  const [baseline, setBaseline] = useState("100");

  const baselineParsed = Number(baseline);
  const canAdd = name.trim().length > 0 && Number.isFinite(baselineParsed) && baselineParsed > 0;

  function add() {
    if (!canAdd) {
      toast("warning", "Check meter fields", "Name is required and baseline must be positive.");
      return;
    }
    addMeter({
      name: name.trim(),
      plantId: meters[0]?.plantId ?? "plant-shah-alam",
      areaId,
      lineId: null,
      energyType,
      location: areaId.replace("area-", "").replace(/-/g, " "),
      ratedCapacity: Math.ceil(baselineParsed * 2),
      baselineRate: baselineParsed,
      online: true,
    });
    setName("");
    setBaseline("100");
    toast("success", "Sub-meter added", `${name.trim()} is now streaming.`);
  }

  return (
    <section aria-label="Meter management" className="rounded-lg border border-line bg-surface p-5 animate-fade-in-up">
      <h2 className="mb-3 font-mono text-xs uppercase tracking-wider text-muted">Registered Sub-Meters ({meters.length})</h2>
      {meters.length === 0 ? (
        <EmptyState icon="🔌" title="No meters registered." description="Add a sub-meter below to begin monitoring." />
      ) : (
        <ul className="divide-y divide-line/50">
          {meters.map((meter) => (
            <li key={meter.id} className="flex items-center gap-3 py-2">
              <span aria-hidden className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: ENERGY_COLORS[meter.energyType] }} />
              <span className="font-mono text-xs text-muted">{meter.id}</span>
              <input
                aria-label={`Edit name of ${meter.id}`}
                value={meter.name}
                onChange={(e) => updateMeter(meter.id, { name: e.target.value })}
                className="min-w-0 flex-1 rounded border border-transparent bg-transparent px-2 py-1 text-sm text-slate-200 hover:border-line focus-visible:border-accent focus-visible:outline-none"
              />
              <Select
                aria-label={`Energy type of ${meter.id}`}
                value={meter.energyType}
                onChange={(e) => updateMeter(meter.id, { energyType: e.target.value as EnergyType })}
                options={factorsToOptions()}
                className="!py-1 text-xs"
              />
              <Button variant="ghost" className="px-2 py-1 text-xs hover:text-critical" onClick={() => removeMeter(meter.id)}>
                Remove
              </Button>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 grid grid-cols-5 items-start gap-3 rounded-md border border-line bg-base p-3">
        <div className="col-span-2">
          <Input label="New meter name" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <Select
          label="Area"
          value={areaId}
          onChange={(e) => setAreaId(e.target.value)}
          options={areas.map((a) => ({ value: a, label: a.replace("area-", "") }))}
        />
        <Select
          label="Stream"
          value={energyType}
          onChange={(e) => setEnergyType(e.target.value as EnergyType)}
          options={factorsToOptions()}
        />
        <div>
          <Input
            label="Baseline (per hour)"
            type="number"
            step="any"
            min={1}
            value={baseline}
            onChange={(e) => setBaseline(e.target.value)}
            aria-invalid={!(Number.isFinite(Number(baseline)) && Number(baseline) > 0)}
          />
          <Button className="mt-2 w-full" onClick={add}>
            Add Meter
          </Button>
        </div>
      </div>
    </section>
  );
}

function factorsToOptions(): SelectOption[] {
  return (Object.keys(ENERGY_LABELS) as EnergyType[]).map((t) => ({ value: t, label: ENERGY_LABELS[t] }));
}

function NotificationsPanel() {
  const { config, updateConfig } = useConfig();
  const { toast } = useToast();
  const [retention, setRetention] = useState(String(config.retentionDays));
  const retentionParsed = Number(retention);
  const retentionValid =
    retention !== "" && Number.isInteger(retentionParsed) && retentionParsed >= 30 && retentionParsed <= 3650;

  function save() {
    if (!retentionValid) {
      toast("critical", "Cannot save", "Data retention must be between 30 and 3650 days.");
      return;
    }
    updateConfig({ retentionDays: retentionParsed });
    toast("success", "Notification & retention settings saved");
  }

  return (
    <form
      noValidate
      aria-label="Notification preferences and data retention"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      className="space-y-5 rounded-lg border border-line bg-surface p-5 animate-fade-in-up"
    >
      <fieldset>
        <legend className="mb-2 font-mono text-xs uppercase tracking-wider text-muted">Notification Channels</legend>
        <div className="space-y-3">
          <label className="flex items-center gap-3 text-sm text-slate-200">
            <Toggle
              checked={config.notifications.email}
              onChange={(checked) => updateConfig({ notifications: { ...config.notifications, email: checked } })}
              label="Email notifications"
            />
            Email alerts to facility distribution list
          </label>
          <label className="flex items-center gap-3 text-sm text-slate-200">
            <Toggle
              checked={config.notifications.inApp}
              onChange={(checked) => updateConfig({ notifications: { ...config.notifications, inApp: checked } })}
              label="In-app notifications"
            />
            In-app banner notifications
          </label>
          <div className="flex items-center gap-3">
            <Select
              label="SMS threshold (minimum severity)"
              value={config.notifications.smsThreshold}
              onChange={(e) =>
                updateConfig({
                  notifications: { ...config.notifications, smsThreshold: e.target.value as "critical" | "warning" },
                })
              }
              options={[
                { value: "critical", label: "Critical only" },
                { value: "warning", label: "Warning and above" },
              ]}
              className="w-64"
            />
          </div>
        </div>
      </fieldset>

      <div className="max-w-xs">
        <Input
          label="Historical data retention (days)"
          type="number"
          min={30}
          max={3650}
          value={retention}
          onChange={(e) => setRetention(e.target.value)}
          aria-invalid={!retentionValid}
          aria-describedby={retentionValid ? undefined : "retention-error"}
        />
        {!retentionValid && (
          <p id="retention-error" role="alert" className="mt-1 text-xs text-critical">
            Retention must be an integer between 30 and 3650 days.
          </p>
        )}
      </div>
      <SaveBar />
    </form>
  );
}

function SaveBar() {
  return (
    <div className="flex gap-3 border-t border-line pt-4">
      <Button type="submit">Save Changes</Button>
      <Button type="button" variant="secondary" onClick={() => window.location.reload()}>
        Reset Panel
      </Button>
    </div>
  );
}

export type { AppConfig };

