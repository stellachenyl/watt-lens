import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { CarbonEquivalentDisplay } from "@/components/widgets/CarbonEquivalentDisplay";
import { TREES_PER_TONNE_CO2 } from "@/lib/constants";

describe("CarbonEquivalentDisplay", () => {
  it("displays total emissions in kg CO2e", () => {
    render(
      <CarbonEquivalentDisplay
        totalKgCo2={1234.5}
        byType={[{ energyType: "electricity", kgCo2: 1234.5, color: "#F59E0B" }]}
      />
    );
    expect(screen.getByText("1,234.5")).toBeInTheDocument();
    expect(screen.getByText("kg CO₂e emitted today")).toBeInTheDocument();
  });

  it("converts tonnes to tree-equivalents using the configured factor", () => {
    render(
      <CarbonEquivalentDisplay
        totalKgCo2={1000}
        byType={[{ energyType: "electricity", kgCo2: 1000, color: "#F59E0B" }]}
      />
    );
    expect(screen.getByText(`≈ ${TREES_PER_TONNE_CO2} 🌳`)).toBeInTheDocument();
  });

  it("breaks emissions down per energy type", () => {
    render(
      <CarbonEquivalentDisplay
        totalKgCo2={1000}
        byType={[
          { energyType: "electricity", kgCo2: 800, color: "#F59E0B" },
          { energyType: "water", kgCo2: 200, color: "#3B82F6" },
        ]}
      />
    );
    expect(screen.getByText("800.0 kg")).toBeInTheDocument();
    expect(screen.getByText("200.0 kg")).toBeInTheDocument();
  });

  it("handles a zero-emission day without division errors", () => {
    render(<CarbonEquivalentDisplay totalKgCo2={0} byType={[]} />);
    expect(screen.getByText("0.0")).toBeInTheDocument();
    expect(screen.getByText("≈ 0 🌳")).toBeInTheDocument();
  });
});
