"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRealtime } from "@/hooks/useRealtime";
import type { AlertRecord, AlertRule, AnomalyStatus } from "@/lib/types";

interface AlertsContextValue {
  rules: AlertRule[];
  addRule: (rule: Omit<AlertRule, "id">) => void;
  updateRule: (id: string, patch: Partial<AlertRule>) => void;
  removeRule: (id: string) => void;
  toggleRule: (id: string) => void;
  history: AlertRecord[];
}

const AlertsContext = createContext<AlertsContextValue | null>(null);

let ruleSeq = 0;

export function AlertsProvider({ children }: { children: ReactNode }) {
  const { anomalies, setAnomalyStatus } = useRealtime();
  const [rules, setRules] = useState<AlertRule[]>([
    {
      id: "rule-1",
      name: "Electricity spike guard",
      meterId: "any",
      energyType: "electricity",
      threshold: 1500,
      condition: "above",
      severity: "critical",
      channel: "sms",
      enabled: true,
    },
    {
      id: "rule-2",
      name: "Compressed air leak watch",
      meterId: "any",
      energyType: "compressed_air",
      threshold: 900,
      condition: "above",
      severity: "warning",
      channel: "email",
      enabled: true,
    },
    {
      id: "rule-3",
      name: "Water main low-flow",
      meterId: "M-WA-001",
      energyType: "water",
      threshold: 60,
      condition: "below",
      severity: "warning",
      channel: "in_app",
      enabled: false,
    },
  ]);

  const value = useMemo<AlertsContextValue>(() => {
    const history: AlertRecord[] = anomalies.slice(0, 200).map((a) => ({
      id: a.id,
      ruleName: `Auto-detection · ${a.energyType.replace("_", " ")} > 150% of 7-day average`,
      meterName: a.meterName,
      timestamp: a.timestamp,
      value: a.value,
      threshold: Math.round(a.baseline * 1.5),
      severity: a.level === "critical" ? "critical" : "warning",
      acknowledged: a.status !== ("active" as AnomalyStatus),
    }));

    return {
      rules,
      addRule: (rule) =>
        setRules((prev) => [...prev, { ...rule, id: `rule-${++ruleSeq}-${Date.now()}` }]),
      updateRule: (id, patch) =>
        setRules((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r))),
      removeRule: (id) => setRules((prev) => prev.filter((r) => r.id !== id)),
      toggleRule: (id) =>
        setRules((prev) => prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r))),
      history,
    };
  }, [rules, anomalies]);

  return <AlertsContext.Provider value={value}>{children}</AlertsContext.Provider>;
}

export function useAlerts(): AlertsContextValue {
  const ctx = useContext(AlertsContext);
  if (!ctx) throw new Error("useAlerts must be used within AlertsProvider");
  return ctx;
}
