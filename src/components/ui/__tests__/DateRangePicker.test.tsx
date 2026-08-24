import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { DateRangePicker } from "@/components/ui/DateRangePicker";

describe("DateRangePicker", () => {
  it("defaults to Today as the active preset", () => {
    render(<DateRangePicker />);
    expect(screen.getByRole("radio", { name: "Today" }).getAttribute("aria-checked")).toBe("true");
  });

  it("reports preset selection to the parent", () => {
    const onChange = vi.fn();
    render(<DateRangePicker onChange={onChange} />);
    fireEvent.click(screen.getByRole("radio", { name: "This Week" }));
    expect(onChange).toHaveBeenCalledWith("week");
    expect(screen.getByRole("radio", { name: "This Week" }).getAttribute("aria-checked")).toBe("true");
  });

  it("respects a controlled value", () => {
    render(<DateRangePicker value="month" />);
    expect(screen.getByRole("radio", { name: "This Month" }).getAttribute("aria-checked")).toBe("true");
    expect(screen.getByRole("radio", { name: "Today" }).getAttribute("aria-checked")).toBe("false");
  });

  it("reveals start/end date inputs only for the Custom preset", () => {
    render(<DateRangePicker onChange={vi.fn()} />);
    expect(screen.queryByLabelText("Start date")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: "Custom" }));
    const start = screen.getByLabelText("Start date") as HTMLInputElement;
    const end = screen.getByLabelText("End date");
    expect(start).toBeInTheDocument();
    expect(end).toBeInTheDocument();

    fireEvent.change(start, { target: { value: "2026-08-01" } });
    expect(start.value).toBe("2026-08-01");
  });

  it("emits custom date bounds to the parent as they are entered", () => {
    const onChange = vi.fn();
    render(<DateRangePicker onChange={onChange} />);
    fireEvent.click(screen.getByRole("radio", { name: "Custom" }));
    fireEvent.change(screen.getByLabelText("Start date"), { target: { value: "2026-08-01" } });
    fireEvent.change(screen.getByLabelText("End date"), { target: { value: "2026-08-15" } });

    expect(onChange).toHaveBeenNthCalledWith(1, "custom", { from: "2026-08-01", to: "" });
    expect(onChange).toHaveBeenNthCalledWith(2, "custom", { from: "2026-08-01", to: "2026-08-15" });
  });
});
