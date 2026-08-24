import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MeterCard } from "@/components/widgets/MeterCard";
import { flatHistory, makeMeter, makeReading } from "@/test/fixtures";

describe("MeterCard", () => {
  const meter = makeMeter();

  it("shows meter identity, current value, unit and rate", () => {
    render(<MeterCard meter={meter} reading={makeReading(120)} history={flatHistory()} />);
    expect(screen.getByRole("heading", { name: "Test Meter" })).toBeInTheDocument();
    expect(screen.getByText("Bay 1, Stamping Hall")).toBeInTheDocument();
    expect(screen.getByText("120.0")).toBeInTheDocument();
    expect(screen.getByText("kWh")).toBeInTheDocument();
    expect(screen.getByText(/rate 2\.00 kWh\/min/)).toBeInTheDocument();
  });

  it("renders an online status badge for healthy meters", () => {
    render(<MeterCard meter={meter} reading={makeReading(100)} history={flatHistory()} />);
    expect(screen.getAllByText("Online").length).toBeGreaterThan(0);
  });

  it("flags offline meters with a critical badge and no fabricated readings", () => {
    render(
      <MeterCard meter={makeMeter({ online: false })} reading={undefined} history={flatHistory()} />
    );
    expect(screen.getByText("Offline")).toBeInTheDocument();
    expect(screen.getByText("—")).toBeInTheDocument();
    expect(screen.queryByText(/-100\.0%/)).not.toBeInTheDocument();
    expect(screen.getByText(/awaiting telemetry/)).toBeInTheDocument();
  });

  it("marks consumption above the 24h baseline with an upward red trend", () => {
    render(<MeterCard meter={meter} reading={makeReading(120)} history={flatHistory(24, 100)} />);
    const trend = screen.getByText("+20.0%");
    expect(trend.style.color).toBe("rgb(239, 68, 68)");
    expect(screen.getByText("▲")).toBeInTheDocument();
  });

  it("marks consumption below the 24h baseline with a downward green trend", () => {
    render(<MeterCard meter={meter} reading={makeReading(80)} history={flatHistory(24, 100)} />);
    const trend = screen.getByText("-20.0%");
    expect(trend.style.color).toBe("rgb(16, 185, 129)");
    expect(screen.getByText("▼")).toBeInTheDocument();
  });

  it("formats an exactly-at-baseline reading with a neutral signed zero delta", () => {
    render(<MeterCard meter={meter} reading={makeReading(100)} history={flatHistory(24, 100)} />);
    expect(screen.getByText("+0.0%")).toBeInTheDocument();
    expect(screen.getByText("▼")).toBeInTheDocument();
  });
});
