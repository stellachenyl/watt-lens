"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Tabs } from "@/components/ui/Tabs";
import { useToast } from "@/components/ui/Toast";

export default function SettingsPage() {
  const { toast } = useToast();
  const [threshold, setThreshold] = useState("150");
  const [interval, setIntervalSec] = useState("5");

  return (
    <div className="max-w-3xl space-y-4">
      <h1 className="text-xl font-bold text-slate-50">Settings</h1>

      <Tabs
        items={[
          {
            id: "monitoring",
            label: "Monitoring",
            content: (
              <form
                className="space-y-5 rounded-lg border border-line bg-surface p-5"
                onSubmit={(e) => {
                  e.preventDefault();
                  toast("success", "Monitoring settings saved", `Threshold ${threshold}% · Poll every ${interval}s`);
                }}
              >
                <Input
                  label="Anomaly threshold (% of 7-day average)"
                  type="number"
                  min={110}
                  max={300}
                  value={threshold}
                  onChange={(e) => setThreshold(e.target.value)}
                />
                <Input
                  label="Telemetry poll interval (seconds)"
                  type="number"
                  min={1}
                  max={60}
                  value={interval}
                  onChange={(e) => setIntervalSec(e.target.value)}
                />
                <Select
                  label="Tariff schedule"
                  defaultValue="tnb-e2"
                  options={[
                    { value: "tnb-e2", label: "TNB Tariff E2 — Medium Voltage Peak/Off-Peak" },
                    { value: "tnb-e3", label: "TNB Tariff E3 — Large Industrial" },
                    { value: "custom", label: "Custom rate card" },
                  ]}
                />
                <Select
                  label="Carbon accounting boundary"
                  defaultValue="scope12"
                  options={[
                    { value: "scope12", label: "Scope 1 + Scope 2 (operational control)" },
                    { value: "scope2", label: "Scope 2 only (purchased energy)" },
                  ]}
                />
                <div className="flex gap-3 border-t border-line pt-4">
                  <Button type="submit">Save Changes</Button>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => toast("info", "Settings reset to plant defaults")}
                  >
                    Reset to Defaults
                  </Button>
                </div>
              </form>
            ),
          },
          {
            id: "notifications",
            label: "Notifications",
            content: (
              <form
                className="space-y-5 rounded-lg border border-line bg-surface p-5"
                onSubmit={(e) => {
                  e.preventDefault();
                  toast("warning", "Notification rules updated", "Control room will re-sync within one minute");
                }}
              >
                <Select
                  label="Critical spike escalation"
                  defaultValue="sms"
                  options={[
                    { value: "sms", label: "SMS + dashboard banner" },
                    { value: "email", label: "Email to facility manager" },
                    { value: "silent", label: "Dashboard only" },
                  ]}
                />
                <Input label="Escalation email" type="email" placeholder="energy.manager@plant.example.com" />
                <Button type="submit">Update Notifications</Button>
              </form>
            ),
          },
        ]}
      />

      <section className="rounded-lg border border-line bg-surface p-5">
        <h2 className="font-mono text-xs uppercase tracking-wider text-muted">Data &amp; Storage</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">
          Historical readings are cached locally in IndexedDB for offline wall-display operation.
          Clearing the cache removes up to 30 days of local history; cloud history is unaffected.
        </p>
        <div className="mt-3">
          <Button variant="danger" onClick={() => toast("critical", "Local cache cleared")}>
            Clear Local Cache
          </Button>
        </div>
      </section>
    </div>
  );
}
