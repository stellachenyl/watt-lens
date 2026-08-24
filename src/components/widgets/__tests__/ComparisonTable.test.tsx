import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { ComparisonTable } from "@/components/widgets/ComparisonTable";
import type { ComparisonRow } from "@/components/widgets/ComparisonTable";

const rows: ComparisonRow[] = [
  { machine: "Press 400T #1", beforeIntensity: 0.4, afterIntensity: 0.36, unit: "kWh/unit" },
  { machine: "Test Bench Rig", beforeIntensity: 0.2, afterIntensity: 0.3, unit: "kWh/unit" },
];

describe("ComparisonTable", () => {
  it("renders before/after intensities with three-decimal precision", () => {
    render(<ComparisonTable rows={rows} />);
    expect(screen.getByText("Press 400T #1")).toBeInTheDocument();
    expect(screen.getByText("0.400")).toBeInTheDocument();
    expect(screen.getByText("0.360")).toBeInTheDocument();
  });

  it("marks reduced intensity as an improvement", () => {
    render(<ComparisonTable rows={rows} />);
    const cell = screen.getByText(/▼\s*-10\.0%/);
    expect(cell.className).toContain("text-normal");
  });

  it("marks increased intensity as a regression in red", () => {
    render(<ComparisonTable rows={rows} />);
    const cell = screen.getByText(/▲\s*50\.0%/);
    expect(cell.className).toContain("text-critical");
  });

  it("shows the absolute delta alongside the percentage", () => {
    render(<ComparisonTable rows={rows} />);
    expect(screen.getByText(/-0\.040/)).toBeInTheDocument();
    expect(screen.getByText(/\+0\.100/)).toBeInTheDocument();
  });
});
