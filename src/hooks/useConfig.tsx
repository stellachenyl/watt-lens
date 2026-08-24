"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { DEFAULT_CONFIG } from "@/lib/constants";
import type { AppConfig, EnergyType } from "@/lib/types";

const STORAGE_KEY = "wattlens-config";

interface ConfigContextValue {
  config: AppConfig;
  updateConfig: (patch: Partial<AppConfig>) => void;
  resetConfig: () => void;
}

const ConfigContext = createContext<ConfigContextValue | null>(null);

function loadConfig(): AppConfig {
  if (typeof window === "undefined") return DEFAULT_CONFIG;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;
    const parsed = JSON.parse(raw) as Partial<AppConfig>;
    return { ...DEFAULT_CONFIG, ...parsed, emissionFactors: { ...DEFAULT_CONFIG.emissionFactors, ...parsed.emissionFactors }, notifications: { ...DEFAULT_CONFIG.notifications, ...parsed.notifications } };
  } catch {
    return DEFAULT_CONFIG;
  }
}

export function ConfigProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<AppConfig>(loadConfig);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
    }
  }, [config]);

  const value = useMemo<ConfigContextValue>(
    () => ({
      config,
      updateConfig: (patch) => setConfig((prev) => ({ ...prev, ...patch })),
      resetConfig: () => setConfig(DEFAULT_CONFIG),
    }),
    [config]
  );

  return <ConfigContext.Provider value={value}>{children}</ConfigContext.Provider>;
}

export function useConfig(): ConfigContextValue {
  const ctx = useContext(ConfigContext);
  if (!ctx) throw new Error("useConfig must be used within ConfigProvider");
  return ctx;
}

export function unitRate(energyType: EnergyType, config: AppConfig): number {
  switch (energyType) {
    case "electricity":
      return config.tariffPeak;
    case "gas":
      return config.gasRate;
    case "compressed_air":
      return config.airRate;
    case "water":
      return config.waterRate;
  }
}
