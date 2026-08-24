import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { SubMeterTree } from "@/components/widgets/SubMeterTree";
import { makeMeter } from "@/test/fixtures";
import type { Area, Line, Meter } from "@/lib/types";

const areas: Area[] = [
  { id: "a1", plantId: "p1", name: "Assembly Hall" },
  { id: "a2", plantId: "p1", name: "Utilities" },
];

const lines: Line[] = [{ id: "l1", areaId: "a1", name: "Line A1" }];

const meters: Meter[] = [
  makeMeter({ id: "m1", name: "Standalone Meter", areaId: "a1", lineId: null }),
  makeMeter({ id: "m2", name: "Nested Meter", areaId: "a1", lineId: "l1" }),
];

describe("SubMeterTree", () => {
  it("shows the plant and area-level meters on first render (areas expanded by default)", () => {
    render(
      <SubMeterTree plantName="Shah Alam Plant 1" areas={areas} lines={lines} meters={meters} />
    );
    expect(screen.getAllByText(/Shah Alam Plant 1/).length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: /Standalone Meter/ })).toBeInTheDocument();
  });

  it("keeps lines collapsed until expanded, then reveals nested meters", () => {
    render(
      <SubMeterTree plantName="P" areas={areas} lines={lines} meters={meters} />
    );
    expect(screen.queryByRole("button", { name: /Nested Meter/ })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Line A1/ }));
    expect(screen.getByRole("button", { name: /Nested Meter/ })).toBeInTheDocument();
  });

  it("collapses an area: aria-expanded flips and children become visually hidden", () => {
    render(
      <SubMeterTree plantName="P" areas={areas} lines={lines} meters={meters} />
    );
    const areaButton = screen.getByRole("button", { name: /Assembly Hall/ });
    fireEvent.click(areaButton);
    expect(areaButton.closest("li")?.getAttribute("aria-expanded")).toBe("false");
    const leaf = screen.getByRole("button", { name: /Standalone Meter/ });
    expect(leaf.closest("[data-open]")).toHaveAttribute("data-open", "false");
  });

  it("reports the selected meter to the parent", () => {
    const onSelect = vi.fn();
    render(
      <SubMeterTree
        plantName="P"
        areas={areas}
        lines={lines}
        meters={meters}
        onSelectMeter={onSelect}
      />
    );
    fireEvent.click(screen.getByRole("button", { name: /Standalone Meter/ }));
    expect(onSelect).toHaveBeenCalledWith("m1");
  });

  it("marks the controlled selected meter with aria-selected", () => {
    render(
      <SubMeterTree
        plantName="P"
        areas={areas}
        lines={lines}
        meters={meters}
        selectedMeterId="m1"
      />
    );
    const leaf = screen.getByRole("button", { name: /Standalone Meter/ });
    expect(leaf.getAttribute("aria-current")).toBe("true");
    expect(leaf.closest("li")?.getAttribute("aria-selected")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: /Line A1/ }));
    const other = screen.getByRole("button", { name: /Nested Meter/ });
    expect(other.closest("li")?.getAttribute("aria-selected")).toBe("false");
  });

  it("marks offline machines inside the hierarchy", () => {
    const offline = [makeMeter({ id: "m1", name: "Dead Meter", areaId: "a1", online: false })];
    render(<SubMeterTree plantName="P" areas={areas} lines={[]} meters={offline} />);
    expect(screen.getByText("offline")).toBeInTheDocument();
  });
});
