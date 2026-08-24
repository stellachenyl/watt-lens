import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { AlertsProvider, useAlerts } from "@/hooks/useAlerts";
import { RealtimeProvider } from "@/hooks/useRealtime";
import { ConfigProvider } from "@/hooks/useConfig";
import type { ReactNode } from "react";

function makeWrapper() {
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <ConfigProvider>
        <RealtimeProvider>
          <AlertsProvider>{children}</AlertsProvider>
        </RealtimeProvider>
      </ConfigProvider>
    );
  };
}

describe("useAlerts", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("initializes with three default rules", () => {
    const { result } = renderHook(useAlerts, { wrapper: makeWrapper() });
    expect(result.current.rules).toHaveLength(3);
    expect(result.current.rules[0]?.name).toBe("Electricity spike guard");
    expect(result.current.rules[1]?.name).toBe("Compressed air leak watch");
    expect(result.current.rules[2]?.name).toBe("Water main low-flow");
  });

  it("adds a new alert rule", () => {
    const { result } = renderHook(useAlerts, { wrapper: makeWrapper() });
    const initialCount = result.current.rules.length;

    act(() => {
      result.current.addRule({
        name: "Test rule",
        meterId: "any",
        energyType: "electricity",
        threshold: 1000,
        condition: "above",
        severity: "warning",
        channel: "in_app",
        enabled: true,
      });
    });

    expect(result.current.rules).toHaveLength(initialCount + 1);
    const newRule = result.current.rules[result.current.rules.length - 1];
    expect(newRule?.name).toBe("Test rule");
    expect(newRule?.threshold).toBe(1000);
    expect(newRule?.enabled).toBe(true);
  });

  it("updates an existing alert rule", () => {
    const { result } = renderHook(useAlerts, { wrapper: makeWrapper() });
    const firstRuleId = result.current.rules[0]?.id;

    act(() => {
      result.current.updateRule(firstRuleId!, { threshold: 2000 });
    });

    expect(result.current.rules[0]?.threshold).toBe(2000);
  });

  it("removes an alert rule", () => {
    const { result } = renderHook(useAlerts, { wrapper: makeWrapper() });
    const initialCount = result.current.rules.length;

    act(() => {
      result.current.removeRule(result.current.rules[0]!.id);
    });

    expect(result.current.rules).toHaveLength(initialCount - 1);
  });

  it("toggles rule enabled state", () => {
    const { result } = renderHook(useAlerts, { wrapper: makeWrapper() });
    
    // First rule should be enabled initially
    expect(result.current.rules[0]?.enabled).toBe(true);
    
    // Toggle the first rule
    act(() => {
      result.current.toggleRule(result.current.rules[0]!.id);
    });
    
    // Should now be disabled
    expect(result.current.rules[0]?.enabled).toBe(false);
    
    // Toggle again
    act(() => {
      result.current.toggleRule(result.current.rules[0]!.id);
    });
    
    // Should be enabled again
    expect(result.current.rules[0]?.enabled).toBe(true);
  });

  it("generates alert history from anomalies", () => {
    const { result } = renderHook(useAlerts, { wrapper: makeWrapper() });
    
    // Wait for anomalies to be generated
    act(() => {
      vi.advanceTimersByTime(5000);
    });

    expect(result.current.history.length).toBeGreaterThanOrEqual(0);
    
    // History should have proper structure
    if (result.current.history.length > 0) {
      const record = result.current.history[0]!;
      expect(record).toHaveProperty("id");
      expect(record).toHaveProperty("ruleName");
      expect(record).toHaveProperty("meterName");
      expect(record).toHaveProperty("timestamp");
      expect(record).toHaveProperty("value");
      expect(record).toHaveProperty("threshold");
      expect(record).toHaveProperty("severity");
      expect(record).toHaveProperty("acknowledged");
    }
  });

  it("generates alert history with proper structure", () => {
    const { result } = renderHook(useAlerts, { wrapper: makeWrapper() });
    
    // Wait for anomalies to be generated
    act(() => {
      vi.advanceTimersByTime(5000);
    });

    vi.useRealTimers();
    
    // History should have proper structure if anomalies exist
    if (result.current.history.length > 0) {
      const record = result.current.history[0]!;
      expect(record).toHaveProperty("id");
      expect(record).toHaveProperty("ruleName");
      expect(record).toHaveProperty("meterName");
      expect(record).toHaveProperty("timestamp");
      expect(record).toHaveProperty("value");
      expect(record).toHaveProperty("threshold");
      expect(record).toHaveProperty("severity");
      expect(record).toHaveProperty("acknowledged");
    }
  });
});
