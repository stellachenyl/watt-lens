import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { TimeSeriesChart } from "@/components/widgets/TimeSeriesChart";
import type { HistoryPoint } from "@/lib/types";

const HOUR = 3_600_000;
const START = 1_700_000_000_000;

function series(values: number[]): HistoryPoint[] {
  return values.map((value, i) => ({ timestamp: START + i * HOUR, value }));
}

describe("TimeSeriesChart", () => {
  it("shows an awaiting-telemetry placeholder when no series is provided", () => {
    render(<TimeSeriesChart series={[]} targetValue={100} energyType="electricity" />);
    expect(screen.getByText(/Awaiting telemetry stream/)).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("renders the consumption trace in the energy-type color", () => {
    const { container } = render(
      <TimeSeriesChart series={series([10, 20, 15])} targetValue={12} energyType="electricity" />
    );
    expect(screen.getByRole("img")).toHaveAttribute(
      "aria-label",
      "Electricity consumption over time with target line"
    );
    expect(container.querySelector('path[stroke="#F59E0B"]')).toBeInTheDocument();
  });

  it("overlays the target line as a dashed accent stroke", () => {
    const { container } = render(
      <TimeSeriesChart series={series([10, 20, 15])} targetValue={12} energyType="electricity" />
    );
    const target = container.querySelector('path[stroke="#10B981"], line[stroke="#10B981"]');
    expect(target).not.toBeNull();
    expect(target!.getAttribute("stroke-dasharray")).toBe("6 4");
  });

  it("renders a valid path for a single-point series (no NaN coordinates)", () => {
    const { container } = render(
      <TimeSeriesChart series={series([42])} targetValue={30} energyType="gas" />
    );
    const trace = container.querySelector('path[stroke="#F97316"]');
    expect(trace).not.toBeNull();
    expect(trace!.getAttribute("d") ?? "").not.toContain("NaN");
  });

  it("scales the y-axis above both peak consumption and target", () => {
    render(<TimeSeriesChart series={series([80, 90])} targetValue={95} energyType="water" />);
    expect(screen.getByText("103")).toBeInTheDocument();
  });

  it("generates unique gradient ids when two charts share an energy type", () => {
    const { container } = render(
      <>
        <TimeSeriesChart series={series([10, 20])} targetValue={12} energyType="electricity" />
        <TimeSeriesChart series={series([15, 25])} targetValue={18} energyType="electricity" />
      </>
    );
    const gradients = Array.from(container.querySelectorAll("linearGradient"));
    expect(gradients).toHaveLength(2);
    expect(new Set(gradients.map((g) => g.id)).size).toBe(2);
    for (const g of gradients) {
      expect(container.querySelector(`path[fill="url(#${g.id})"]`)).not.toBeNull();
    }
  });
});
