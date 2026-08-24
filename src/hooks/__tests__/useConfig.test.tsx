import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { ConfigProvider, useConfig } from "@/hooks/useConfig";
import { DEFAULT_CONFIG } from "@/lib/constants";
import type { ReactNode } from "react";

function makeWrapper() {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <ConfigProvider>{children}</ConfigProvider>;
  };
}

describe("useConfig", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_TARIFF_PEAK", undefined);
    vi.stubEnv("NEXT_PUBLIC_TARIFF_OFF_PEAK", undefined);
    vi.stubEnv("NEXT_PUBLIC_GAS_RATE", undefined);
    vi.stubEnv("NEXT_PUBLIC_WATER_RATE", undefined);
    vi.stubEnv("NEXT_PUBLIC_AIR_RATE", undefined);
    vi.stubEnv("NEXT_PUBLIC_GRID_EMISSION_FACTOR", undefined);
    vi.stubEnv("NEXT_PUBLIC_DATA_RETENTION_DAYS", undefined);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("loads default config when no localStorage data exists", () => {
    // Clear localStorage
    localStorage.clear();
    
    const { result } = renderHook(useConfig, { wrapper: makeWrapper() });
    
    expect(result.current.config).toEqual(DEFAULT_CONFIG);
  });

  it("persists config to localStorage", () => {
    localStorage.clear();
    const { result } = renderHook(useConfig, { wrapper: makeWrapper() });

    act(() => {
      result.current.updateConfig({ tariffPeak: 0.6 });
    });

    const stored = localStorage.getItem("wattlens-config");
    expect(stored).toBeTruthy();
    const parsed = JSON.parse(stored!);
    expect(parsed.tariffPeak).toBe(0.6);
  });

  it("loads persisted config from localStorage", () => {
    localStorage.setItem(
      "wattlens-config",
      JSON.stringify({ tariffPeak: 0.75 })
    );

    const { result } = renderHook(useConfig, { wrapper: makeWrapper() });

    expect(result.current.config.tariffPeak).toBe(0.75);
  });

  it("merges persisted config with defaults", () => {
    localStorage.setItem(
      "wattlens-config",
      JSON.stringify({ tariffPeak: 0.8 })
    );

    const { result } = renderHook(useConfig, { wrapper: makeWrapper() });

    // tariffPeak should be overridden
    expect(result.current.config.tariffPeak).toBe(0.8);
    // Other defaults should remain
    expect(result.current.config.tariffOffPeak).toBe(DEFAULT_CONFIG.tariffOffPeak);
    expect(result.current.config.gasRate).toBe(DEFAULT_CONFIG.gasRate);
  });

  it("handles corrupted localStorage data gracefully", () => {
    localStorage.setItem("wattlens-config", "invalid json{{{");

    const { result } = renderHook(useConfig, { wrapper: makeWrapper() });

    // Should fall back to defaults
    expect(result.current.config).toEqual(DEFAULT_CONFIG);
  });

  it("resets config to defaults", () => {
    const { result } = renderHook(useConfig, { wrapper: makeWrapper() });

    act(() => {
      result.current.updateConfig({ tariffPeak: 0.9 });
    });

    expect(result.current.config.tariffPeak).toBe(0.9);

    act(() => {
      result.current.resetConfig();
    });

    expect(result.current.config.tariffPeak).toBe(DEFAULT_CONFIG.tariffPeak);
  });

  it("updates emission factors correctly", () => {
    const { result } = renderHook(useConfig, { wrapper: makeWrapper() });

    act(() => {
      result.current.updateConfig({
        emissionFactors: {
          ...result.current.config.emissionFactors,
          electricity: 0.6,
        },
      });
    });

    expect(result.current.config.emissionFactors.electricity).toBe(0.6);
  });

  it("updates notification preferences", () => {
    const { result } = renderHook(useConfig, { wrapper: makeWrapper() });

    act(() => {
      result.current.updateConfig({
        notifications: {
          ...result.current.config.notifications,
          email: false,
        },
      });
    });

    expect(result.current.config.notifications.email).toBe(false);
  });
});
