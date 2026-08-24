import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

describe("Button", () => {
  it("renders primary styling and forwards clicks", () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save</Button>);
    const button = screen.getByRole("button", { name: "Save" });
    expect(button.className).toContain("bg-accent");
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("does not fire when disabled", () => {
    const onClick = vi.fn();
    render(<Button disabled onClick={onClick}>Save</Button>);
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onClick).not.toHaveBeenCalled();
  });

  it("applies the danger variant for destructive actions", () => {
    render(<Button variant="danger">Clear Cache</Button>);
    expect(screen.getByRole("button", { name: "Clear Cache" }).className).toContain("bg-critical");
  });
});

describe("Input", () => {
  it("associates its label with the field for assistive tech", () => {
    render(<Input label="Anomaly threshold" type="number" />);
    const input = screen.getByLabelText("Anomaly threshold");
    expect(input.getAttribute("type")).toBe("number");
  });

  it("accepts typed values and exposes them to forms", () => {
    render(<Input label="Threshold" />);
    const input = screen.getByLabelText("Threshold") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "150" } });
    expect(input.value).toBe("150");
  });
});

describe("Select", () => {
  it("renders options with one selected and reports changes", () => {
    const onChange = vi.fn();
    render(
      <Select
        label="Tariff"
        onChange={onChange}
        defaultValue="tnb-e2"
        options={[
          { value: "tnb-e2", label: "TNB E2" },
          { value: "custom", label: "Custom rate card" },
        ]}
      />
    );
    const select = screen.getByLabelText("Tariff") as HTMLSelectElement;
    expect(select.value).toBe("tnb-e2");
    fireEvent.change(select, { target: { value: "custom" } });
    expect(onChange).toHaveBeenCalledOnce();
  });
});
