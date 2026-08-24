import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { AnomalyAlert } from "@/components/widgets/AnomalyAlert";
import { makeAnomaly } from "@/test/fixtures";

describe("AnomalyAlert", () => {
  it("announces itself as an alert region", () => {
    render(<AnomalyAlert anomaly={makeAnomaly()} />);
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });

  it("displays meter identity, reading vs baseline, deviation and cause", () => {
    render(<AnomalyAlert anomaly={makeAnomaly()} unit="kWh" />);
    expect(screen.getByText("Test Meter")).toBeInTheDocument();
    expect(screen.getByText("M-TST-001")).toBeInTheDocument();
    expect(screen.getByText("250.0 kWh")).toBeInTheDocument();
    expect(screen.getByText(/baseline 100\.0/)).toBeInTheDocument();
    expect(screen.getByText("+150%")).toBeInTheDocument();
    expect(screen.getByText("Idle equipment left running on shift changeover")).toBeInTheDocument();
  });

  it("uses critical severity styling for critical spikes", () => {
    render(<AnomalyAlert anomaly={makeAnomaly({ level: "critical" })} />);
    expect(screen.getByText("Critical Spike Detected")).toBeInTheDocument();
  });

  it("uses warning styling for above-target deviations", () => {
    render(
      <AnomalyAlert
        anomaly={makeAnomaly({ level: "above_target", deviationPct: 55, value: 155 })}
      />
    );
    expect(screen.getByText("Above Target Threshold")).toBeInTheDocument();
    expect(screen.getByText("+55%")).toBeInTheDocument();
  });

  it("exposes an ISO timestamp for tooling instead of relying on locale rendering", () => {
    render(<AnomalyAlert anomaly={makeAnomaly()} />);
    const time = screen.getByRole("alert").querySelector("time");
    expect(time?.getAttribute("datetime")).toBe(new Date(1_700_000_000_000).toISOString());
  });
});
