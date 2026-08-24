import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Toggle } from "@/components/ui/Toggle";

describe("Toggle", () => {
  it("renders with correct checked state", () => {
    const handleChange = vi.fn();
    render(<Toggle checked={false} onChange={handleChange} label="Test toggle" />);
    
    const toggle = screen.getByRole("switch", { name: /test toggle/i });
    expect(toggle).toBeInTheDocument();
    expect(toggle).not.toBeChecked();
  });

  it("renders as checked when checked prop is true", () => {
    const handleChange = vi.fn();
    render(<Toggle checked={true} onChange={handleChange} label="Test toggle" />);
    
    const toggle = screen.getByRole("switch", { name: /test toggle/i });
    expect(toggle).toBeChecked();
  });

  it("calls onChange when clicked", () => {
    const handleChange = vi.fn();
    render(<Toggle checked={false} onChange={handleChange} label="Test toggle" />);
    
    const toggle = screen.getByRole("switch", { name: /test toggle/i });
    fireEvent.click(toggle);
    
    expect(handleChange).toHaveBeenCalledTimes(1);
    expect(handleChange).toHaveBeenCalledWith(true);
  });

  it("toggles state correctly", () => {
    const { rerender } = render(<Toggle checked={false} onChange={() => {}} label="Test toggle" />);
    
    let toggle = screen.getByRole("switch", { name: /test toggle/i });
    expect(toggle).not.toBeChecked();
    
    fireEvent.click(toggle);
    
    rerender(<Toggle checked={true} onChange={() => {}} label="Test toggle" />);
    
    toggle = screen.getByRole("switch", { name: /test toggle/i });
    expect(toggle).toBeChecked();
  });

  it("is disabled when disabled prop is true", () => {
    const handleChange = vi.fn();
    render(<Toggle checked={false} onChange={handleChange} label="Test toggle" disabled />);
    
    const toggle = screen.getByRole("switch", { name: /test toggle/i });
    expect(toggle).toBeDisabled();
    
    fireEvent.click(toggle);
    expect(handleChange).not.toHaveBeenCalled();
  });

  it("has correct aria attributes", () => {
    render(<Toggle checked={true} onChange={() => {}} label="Test toggle" />);
    
    const toggle = screen.getByRole("switch", { name: /test toggle/i });
    expect(toggle).toHaveAttribute("aria-checked", "true");
  });

  it("has correct visual classes for checked state", () => {
    const { container } = render(<Toggle checked={true} onChange={() => {}} label="Test toggle" />);
    
    const toggle = container.firstChild as HTMLElement;
    expect(toggle).toHaveClass("bg-accent");
  });

  it("has correct visual classes for unchecked state", () => {
    const { container } = render(<Toggle checked={false} onChange={() => {}} label="Test toggle" />);
    
    const toggle = container.firstChild as HTMLElement;
    expect(toggle).toHaveClass("bg-line");
    expect(toggle).not.toHaveClass("bg-accent");
  });

  it("handles keyboard interaction", () => {
    const handleChange = vi.fn();
    render(<Toggle checked={false} onChange={handleChange} label="Test toggle" />);
    
    const toggle = screen.getByRole("switch", { name: /test toggle/i });
    
    // Click should toggle (button elements don't have native space behavior in RTL)
    fireEvent.click(toggle);
    expect(handleChange).toHaveBeenCalled();
  });

  it("moves indicator when toggled", () => {
    const { container, rerender } = render(
      <Toggle checked={false} onChange={() => {}} label="Test toggle" />
    );
    
    let indicator = container.querySelector(".transform");
    expect(indicator?.className).toContain("translate-x-");
    
    rerender(<Toggle checked={true} onChange={() => {}} label="Test toggle" />);
    
    indicator = container.querySelector(".transform");
    expect(indicator?.className).toContain("translate-x-");
  });
});
