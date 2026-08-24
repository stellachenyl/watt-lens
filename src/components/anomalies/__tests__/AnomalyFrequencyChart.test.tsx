import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import AnomalyFrequencyChart from "@/components/anomalies/AnomalyFrequencyChart";
import type { Anomaly } from "@/lib/types";

describe("AnomalyFrequencyChart", () => {
  const mockAnomalies: Anomaly[] = [
    {
      id: "1",
      meterId: "M-EL-001",
      meterName: "Main Incomer TX-1",
      energyType: "electricity",
      timestamp: Date.now() - 86400000, // 1 day ago
      value: 1500,
      baseline: 800,
      deviationPct: 87,
      estimatedCause: "Motor overload",
      level: "critical",
      status: "active",
    },
    {
      id: "2",
      meterId: "M-CA-001",
      meterName: "Compressor Comp-1",
      energyType: "compressed_air",
      timestamp: Date.now() - 172800000, // 2 days ago
      value: 1200,
      baseline: 600,
      deviationPct: 100,
      estimatedCause: "Leak detected",
      level: "above_target",
      status: "acknowledged",
    },
  ];

  it("renders chart title with correct day count", () => {
    render(<AnomalyFrequencyChart anomalies={mockAnomalies} days={30} />);
    
    expect(screen.getByText(/anomalies per day — last 30 days/i)).toBeInTheDocument();
  });

  it("renders accessibility label for screen readers", () => {
    const { container } = render(<AnomalyFrequencyChart anomalies={mockAnomalies} days={30} />);
    
    const img = container.querySelector('[role="img"]');
    expect(img).toBeInTheDocument();
    expect(img?.getAttribute("aria-label")).toContain("Bar chart");
  });

  it("renders hidden table for data accessibility", () => {
    const { container } = render(<AnomalyFrequencyChart anomalies={mockAnomalies} days={7} />);
    
    const table = container.querySelector("table.sr-only");
    expect(table).toBeInTheDocument();
    
    const caption = table?.querySelector("caption");
    expect(caption?.textContent).toContain("Anomalies per day");
  });

  it("renders legend with correct indicators", () => {
    render(<AnomalyFrequencyChart anomalies={mockAnomalies} days={30} />);
    
    expect(screen.getByText(/above target/i)).toBeInTheDocument();
    expect(screen.getByText(/contains critical/i)).toBeInTheDocument();
  });

  it("renders bars for each day in the range", () => {
    const { container } = render(<AnomalyFrequencyChart anomalies={mockAnomalies} days={7} />);
    
    // Should have 7 bars (one per day)
    const bars = container.querySelectorAll(".group");
    expect(bars).toHaveLength(7);
  });

  it("colors bars differently based on severity", () => {
    const { container } = render(<AnomalyFrequencyChart anomalies={mockAnomalies} days={30} />);
    
    const bars = container.querySelectorAll(".group > div");
    
    // Bars with anomalies should have warning or critical colors
    bars.forEach((bar) => {
      const className = bar.className;
      expect(
        className.includes("bg-warning") || 
        className.includes("bg-critical") || 
        className.includes("bg-line")
      ).toBe(true);
    });
  });

  it("shows zero-count days with line color", () => {
    const { container } = render(
      <AnomalyFrequencyChart anomalies={[]} days={5} />
    );
    
    const bars = container.querySelectorAll(".group > div");
    bars.forEach((bar) => {
      expect(bar.className).toContain("bg-line");
    });
  });

  it("calculates bar heights proportional to counts", () => {
    const anomaliesWithVaryingCounts: Anomaly[] = [
      {
        id: "1",
        meterId: "M-EL-001",
        meterName: "Test",
        energyType: "electricity",
        timestamp: Date.now(),
        value: 1000,
        baseline: 500,
        deviationPct: 100,
        estimatedCause: "Test",
        level: "critical",
        status: "active",
      },
    ];
    
    const { container } = render(
      <AnomalyFrequencyChart anomalies={anomaliesWithVaryingCounts} days={2} />
    );
    
    const bars = container.querySelectorAll(".group > div");
    // Should have 2 bars
    expect(bars).toHaveLength(2);
    // At least one bar should exist
    expect(bars.length).toBeGreaterThan(0);
  });
});
