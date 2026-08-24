import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { ConsumptionGauge } from "@/components/widgets/ConsumptionGauge";

function gaugeText(currentKw: number): string {
  const { container } = render(
    <ConsumptionGauge currentKw={currentKw} peakKw={1000} energyType="electricity" />
  );
  return container.textContent ?? "";
}

describe("ConsumptionGauge", () => {
  it("shows the current draw, peak reference and unit", () => {
    const text = gaugeText(450);
    expect(text).toContain("450");
    expect(text).toContain("peak 1000");
    expect(text).toContain("kW");
  });

  it("classifies draws below 70% of peak as Normal", () => {
    expect(gaugeText(500)).toContain("Normal");
    expect(gaugeText(699)).toContain("Normal");
  });

  it("classifies 70-90% of peak as Above Target", () => {
    expect(gaugeText(700)).toContain("Above Target");
    expect(gaugeText(850)).toContain("Above Target");
  });

  it("classifies 90%+ of peak as Critical Spike", () => {
    expect(gaugeText(900)).toContain("Critical Spike");
    expect(gaugeText(1000)).toContain("Critical Spike");
  });

  it("clamps over-capacity draws without breaking the arc math", () => {
    const { container } = render(
      <ConsumptionGauge currentKw={1500} peakKw={1000} energyType="electricity" />
    );
    const arc = container.querySelector('path[stroke="#EF4444"]');
    expect(arc?.getAttribute("stroke-dashoffset")).toBe("0");
  });
});
