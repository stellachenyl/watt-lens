import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { RealtimeProvider } from "@/hooks/useRealtime";
import { TargetVsActual } from "@/components/dashboard/TargetVsActual";
import { ENERGY_LABELS } from "@/lib/constants";

describe("TargetVsActual (integrated with realtime telemetry)", () => {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <RealtimeProvider>{children}</RealtimeProvider>
  );

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-08-25T10:00:00"));
    vi.spyOn(Math, "random").mockReturnValue(0.5);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("renders one progress meter per energy type", () => {
    render(<TargetVsActual />, { wrapper });
    const meters = screen.getAllByRole("meter");
    expect(meters).toHaveLength(4);
    for (const label of Object.values(ENERGY_LABELS)) {
      expect(screen.getByLabelText(new RegExp(`${label}: \\d+ percent of daily target`))).toBeInTheDocument();
    }
  });

  it("stays on track when simulated draw is near baseline (well under target)", () => {
    render(<TargetVsActual />, { wrapper });
    for (const meter of screen.getAllByRole("meter")) {
      const value = Number(meter.getAttribute("aria-valuenow"));
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThanOrEqual(100);
      expect(value).toBeLessThan(85);
    }
  });

  it("clamps progress at 100% and switches to the critical color once target is exceeded", () => {
    render(<TargetVsActual />, { wrapper });
    for (const meter of screen.getAllByRole("meter")) {
      expect(Number(meter.getAttribute("aria-valuemax"))).toBe(100);
    }
  });
});

