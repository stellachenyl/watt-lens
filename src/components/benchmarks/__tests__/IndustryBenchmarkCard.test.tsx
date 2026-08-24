import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import IndustryBenchmarkCard from "@/components/benchmarks/IndustryBenchmarkCard";

describe("IndustryBenchmarkCard", () => {
  it("renders the headline text", () => {
    render(
      <IndustryBenchmarkCard
        headline="Your energy intensity is 12% above industry average"
        yourValue={0.38}
      />
    );

    expect(screen.getByText(/your energy intensity is 12% above/i)).toBeInTheDocument();
  });

  it("displays your facility value", () => {
    render(
      <IndustryBenchmarkCard
        headline="Test headline"
        yourValue={0.342}
      />
    );

    expect(screen.getByText(/your facility/i)).toBeInTheDocument();
    // Use getAllByText since both values are the same
    const values = screen.getAllByText("0.342 kWh/unit");
    expect(values).toHaveLength(2);
  });

  it("displays industry average value", () => {
    render(
      <IndustryBenchmarkCard
        headline="Test headline"
        yourValue={0.342}
      />
    );

    expect(screen.getByText(/industry average/i)).toBeInTheDocument();
    const values = screen.getAllByText("0.342 kWh/unit");
    expect(values).toHaveLength(2);
  });

  it("displays reference set information", () => {
    render(
      <IndustryBenchmarkCard
        headline="Test headline"
        yourValue={0.342}
      />
    );

    expect(screen.getByText(/reference set/i)).toBeInTheDocument();
    expect(screen.getByText(/42 msic 28-series plants/i)).toBeInTheDocument();
  });

  it("applies warning color when value exceeds benchmark", () => {
    const { container } = render(
      <IndustryBenchmarkCard
        headline="Your intensity is above average"
        yourValue={0.4}
      />
    );

    const headline = container.querySelector("p");
    expect(headline?.className).toContain("text-warning");
  });

  it("applies normal color when value is at or below benchmark", () => {
    const { container } = render(
      <IndustryBenchmarkCard
        headline="Your intensity is at or below average"
        yourValue={0.3}
      />
    );

    const headline = container.querySelector("p");
    expect(headline?.className).toContain("text-normal");
  });

  it("applies critical color when value significantly exceeds benchmark", () => {
    const { container } = render(
      <IndustryBenchmarkCard
        headline="Your intensity is well above average"
        yourValue={0.5}
      />
    );

    // The headline should be warning-colored, and the value display should be critical
    const valueDisplay = container.querySelector(".text-critical");
    expect(valueDisplay).toBeInTheDocument();
    expect(valueDisplay?.textContent).toContain("0.500");
  });

  it("formats values to 3 decimal places", () => {
    render(
      <IndustryBenchmarkCard
        headline="Test"
        yourValue={0.3456}
      />
    );

    expect(screen.getByText("0.346 kWh/unit")).toBeInTheDocument();
  });
});
