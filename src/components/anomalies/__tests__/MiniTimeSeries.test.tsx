import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import MiniTimeSeries from "@/components/anomalies/MiniTimeSeries";
import type { HistoryPoint } from "@/lib/types";

describe("MiniTimeSeries", () => {
  const mockHistory: HistoryPoint[] = Array.from({ length: 10 }, (_, i) => ({
    timestamp: Date.now() - (10 - i) * 3600000, // Hourly points
    value: 100 + i * 10,
  }));

  const spikeTimestamp = Date.now() - 3600000; // 1 hour ago
  const spikeValue = 500;

  it("renders figure element with caption", () => {
    render(
      <MiniTimeSeries
        history={mockHistory}
        spikeValue={spikeValue}
        spikeTimestamp={spikeTimestamp}
        energyType="electricity"
      />
    );

    expect(screen.getByText(/spike in context/i)).toBeInTheDocument();
  });

  it("renders SVG with correct role", () => {
    const { container } = render(
      <MiniTimeSeries
        history={mockHistory}
        spikeValue={spikeValue}
        spikeTimestamp={spikeTimestamp}
        energyType="electricity"
      />
    );

    const svg = container.querySelector("svg");
    expect(svg).toBeInTheDocument();
    expect(svg?.getAttribute("role")).toBe("img");
  });

  it("provides accessibility label for the chart", () => {
    const { container } = render(
      <MiniTimeSeries
        history={mockHistory}
        spikeValue={spikeValue}
        spikeTimestamp={spikeTimestamp}
        energyType="electricity"
      />
    );

    const svg = container.querySelector("svg");
    expect(svg?.getAttribute("aria-label")).toContain("Mini time series");
  });

  it("renders path element for the history line", () => {
    const { container } = render(
      <MiniTimeSeries
        history={mockHistory}
        spikeValue={spikeValue}
        spikeTimestamp={spikeTimestamp}
        energyType="electricity"
      />
    );

    const path = container.querySelector("path");
    expect(path).toBeInTheDocument();
    expect(path?.getAttribute("fill")).toBe("none");
  });

  it("renders circle marker for the spike", () => {
    const { container } = render(
      <MiniTimeSeries
        history={mockHistory}
        spikeValue={spikeValue}
        spikeTimestamp={spikeTimestamp}
        energyType="electricity"
      />
    );

    const circle = container.querySelector("circle");
    expect(circle).toBeInTheDocument();
    expect(circle?.getAttribute("fill")).toBe("#EF4444"); // Red color for spike
  });

  it("renders spike value label", () => {
    render(
      <MiniTimeSeries
        history={mockHistory}
        spikeValue={spikeValue}
        spikeTimestamp={spikeTimestamp}
        energyType="electricity"
      />
    );

    expect(screen.getByText("500.0")).toBeInTheDocument();
  });

  it("uses correct color for different energy types", () => {
    const { container: electricityContainer } = render(
      <MiniTimeSeries
        history={mockHistory}
        spikeValue={spikeValue}
        spikeTimestamp={spikeTimestamp}
        energyType="electricity"
      />
    );

    const { container: gasContainer } = render(
      <MiniTimeSeries
        history={mockHistory}
        spikeValue={spikeValue}
        spikeTimestamp={spikeTimestamp}
        energyType="gas"
      />
    );

    const electricityPath = electricityContainer.querySelector("path");
    const gasPath = gasContainer.querySelector("path");

    // Electricity should be amber (#F59E0B)
    expect(electricityPath?.getAttribute("stroke")).toBe("#F59E0B");
    // Gas should be orange (#F97316)
    expect(gasPath?.getAttribute("stroke")).toBe("#F97316");
  });

  it("handles empty history gracefully", () => {
    const { container } = render(
      <MiniTimeSeries
        history={[]}
        spikeValue={spikeValue}
        spikeTimestamp={spikeTimestamp}
        energyType="electricity"
      />
    );

    // Should still render without errors
    expect(container.querySelector("svg")).toBeInTheDocument();
  });
});
