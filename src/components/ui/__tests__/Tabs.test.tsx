import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Tabs } from "@/components/ui/Tabs";

describe("Tabs", () => {
  it("selects the first tab by default and exposes selection state", () => {
    render(<Tabs items={[{ id: "a", label: "Tab A" }, { id: "b", label: "Tab B" }]} />);
    expect(screen.getByRole("tab", { name: "Tab A" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("tab", { name: "Tab B" }).getAttribute("aria-selected")).toBe("false");
  });

  it("honors a controlled active tab", () => {
    render(
      <Tabs activeId="b" items={[{ id: "a", label: "Tab A" }, { id: "b", label: "Tab B" }]} />
    );
    expect(screen.getByRole("tab", { name: "Tab B" }).getAttribute("aria-selected")).toBe("true");
  });

  it("fires onChange when a tab is clicked and moves the selection", () => {
    const onChange = vi.fn();
    render(
      <Tabs
        onChange={onChange}
        items={[{ id: "a", label: "Tab A" }, { id: "b", label: "Tab B" }]}
      />
    );
    fireEvent.click(screen.getByRole("tab", { name: "Tab B" }));
    expect(onChange).toHaveBeenCalledWith("b");
    expect(screen.getByRole("tab", { name: "Tab B" }).getAttribute("aria-selected")).toBe("true");
  });

  it("supports arrow-key focus movement across the tablist", () => {
    render(<Tabs items={[{ id: "a", label: "Tab A" }, { id: "b", label: "Tab B" }]} />);
    const first = screen.getByRole("tab", { name: "Tab A" });
    first.focus();
    fireEvent.keyDown(first, { key: "ArrowRight" });
    expect(screen.getByRole("tab", { name: "Tab B" }).tabIndex).toBe(0);
    fireEvent.keyDown(first, { key: "ArrowLeft" });
    expect(screen.getByRole("tab", { name: "Tab B" }).tabIndex).toBe(-1);
  });
});
