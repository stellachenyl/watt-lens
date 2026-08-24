import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { CostSummary } from "@/components/widgets/CostSummary";
import type { CostBreakdownItem } from "@/lib/types";

const items: CostBreakdownItem[] = [
  { energyType: "electricity", consumption: 1000, unit: "kWh", cost: 520, budget: 500 },
  { energyType: "gas", consumption: 500, unit: "m³", cost: 170, budget: 200 },
];

describe("CostSummary", () => {
  it("breaks down daily cost per energy type against budget", () => {
    render(<CostSummary items={items} />);
    expect(screen.getByText("Electricity")).toBeInTheDocument();
    expect(screen.getByText("Gas")).toBeInTheDocument();
    expect(screen.getByText("RM 520.00")).toBeInTheDocument();
    expect(screen.getByText("RM 500.00")).toBeInTheDocument();
    expect(screen.getByText("+4.0%")).toBeInTheDocument();
  });

  it("totals cost and shows under-budget variance in green", () => {
    render(<CostSummary items={items} />);
    expect(screen.getByText("RM 690.00")).toBeInTheDocument();
    expect(screen.getByText("-1.4%")).toBeInTheDocument();
    const varianceCells = screen.getAllByText("-1.4%");
    expect(varianceCells[varianceCells.length - 1]!.className).toContain("text-normal");
  });

  it("scales figures when switching to the weekly period (×7)", () => {
    render(<CostSummary items={items} />);
    fireEvent.click(screen.getByRole("tab", { name: "Weekly" }));
    expect(screen.getByText("RM 3,640.00")).toBeInTheDocument();
    expect(screen.getByText("RM 1,190.00")).toBeInTheDocument();
    expect(screen.queryByText("RM 690.00")).not.toBeInTheDocument();
  });

  it("scales to the monthly period (×30)", () => {
    render(<CostSummary items={items} />);
    fireEvent.click(screen.getByRole("tab", { name: "Monthly" }));
    expect(screen.getByText("RM 15,600.00")).toBeInTheDocument();
  });

  it("surfaces the applied tariff schedule", () => {
    render(<CostSummary items={items} />);
    expect(
      screen.getByText(/Peak \(0\.52\) \/ Off-Peak \(0\.34\) RM\/kWh/)
    ).toBeInTheDocument();
  });
});
