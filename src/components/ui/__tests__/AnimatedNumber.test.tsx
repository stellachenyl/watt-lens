import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, renderHook } from "@testing-library/react";
import { AnimatedNumber, useAnimatedValue } from "@/components/ui/AnimatedNumber";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

vi.mock("@/hooks/usePrefersReducedMotion", () => ({
  usePrefersReducedMotion: vi.fn(),
}));

describe("AnimatedNumber", () => {
  it("renders the display value", () => {
    render(<AnimatedNumber displayValue="123.45" className="test-class" />);
    
    expect(screen.getByText("123.45")).toBeInTheDocument();
  });

  it("applies custom className", () => {
    const { container } = render(
      <AnimatedNumber displayValue="100" className="custom-class" />
    );
    
    expect(container.firstChild).toHaveClass("custom-class");
  });
});

describe("useAnimatedValue", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.mocked(usePrefersReducedMotion).mockReturnValue(false);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("returns the initial value immediately", () => {
    const { result } = renderHook(() => useAnimatedValue(100));
    expect(result.current).toBe(100);
  });

  it("returns new value when reduced motion is enabled", () => {
    vi.mocked(usePrefersReducedMotion).mockReturnValue(true);

    const { result, rerender } = renderHook(
      ({ value }) => useAnimatedValue(value),
      { initialProps: { value: 100 } }
    );

    rerender({ value: 200 });
    
    // Should jump immediately to new value when reduced motion
    expect(result.current).toBe(200);
  });

  it("does not animate when value hasn't changed", () => {
    const { result, rerender } = renderHook(
      ({ value }) => useAnimatedValue(value),
      { initialProps: { value: 100 } }
    );

    expect(result.current).toBe(100);

    // Render with same value
    rerender({ value: 100 });
    expect(result.current).toBe(100);
  });

  it("handles negative values", () => {
    const { result } = renderHook(() => useAnimatedValue(-50));
    expect(result.current).toBe(-50);
  });
});
