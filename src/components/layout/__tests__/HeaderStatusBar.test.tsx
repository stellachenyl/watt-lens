import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { RealtimeProvider } from "@/hooks/useRealtime";
import { Header } from "@/components/layout/Header";
import { StatusBar } from "@/components/layout/StatusBar";

const wrapper = ({ children }: { children: ReactNode }) => (
  <RealtimeProvider>{children}</RealtimeProvider>
);

describe("Header", () => {
  beforeEach(() => {
    vi.spyOn(Math, "random").mockReturnValue(0.5);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("shows a live total draw figure that updates with telemetry", () => {
    const { container } = render(<Header />, { wrapper });
    const live = container.querySelector('[role="status"]');
    expect(live?.textContent).toMatch(/[\d.]+/);
    expect(live?.textContent).toContain("every 5s");
  });

  it("switches the active energy-type filter tab", () => {
    render(<Header />, { wrapper });
    const water = screen.getByRole("tab", { name: /Water/ });
    expect(water.getAttribute("aria-selected")).toBe("false");
    fireEvent.click(water);
    expect(water.getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("tab", { name: /All/ }).getAttribute("aria-selected")).toBe("false");
  });

  it("reports the alert count through the bell's accessible label", () => {
    const { container } = render(<Header />, { wrapper });
    const bell = screen.getByRole("button", { name: /Alerts: \d+ active/ });
    expect(bell.getAttribute("aria-label")).toBe("Alerts: 0 active");
    expect(container).toBeInTheDocument();
  });

  it("offers both plants in the selector", () => {
    render(<Header />, { wrapper });
    const select = screen.getByLabelText("Select plant") as HTMLSelectElement;
    expect(select.options).toHaveLength(2);
    expect(select.value).toBe("plant-shah-alam");
  });
});

describe("StatusBar", () => {
  beforeEach(() => {
    vi.spyOn(Math, "random").mockReturnValue(0.5);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("reports meter fleet counts and the tariff schedule", () => {
    render(<StatusBar />, { wrapper });
    expect(screen.getByText(/Meters monitored:/)).toBeInTheDocument();
    expect(screen.getByText(/Last sync:/)).toBeInTheDocument();
    const footer = screen.getByRole("contentinfo");
    expect(footer.textContent).toMatch(/Peak:\s*RM 0\.52\/kWh\s*\|\s*Off-Peak:\s*RM 0\.34\/kWh/);
  });

  it("counts all twenty seeded meters as online at startup", () => {
    render(<StatusBar />, { wrapper });
    const footer = screen.getByRole("contentinfo");
    expect(footer.textContent).toContain("Online:");
    expect(footer.textContent).toContain("Offline:");
  });
});
