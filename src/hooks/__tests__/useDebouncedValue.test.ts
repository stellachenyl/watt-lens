import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";

describe("useDebouncedValue", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("returns the initial value immediately", () => {
    const { result } = renderHook(() => useDebouncedValue("hello", 300));
    expect(result.current).toBe("hello");
  });

  it("debounces value changes", () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebouncedValue(value, 300),
      { initialProps: { value: "initial" } }
    );

    // Change value
    act(() => {
      rerender({ value: "changed" });
    });

    // Should still be initial value
    expect(result.current).toBe("initial");

    // Advance timer past debounce delay
    act(() => {
      vi.advanceTimersByTime(300);
    });

    // Should now be changed value
    expect(result.current).toBe("changed");
  });

  it("clears timeout on unmount", () => {
    const clearTimeoutSpy = vi.spyOn(global, "clearTimeout");
    const { unmount } = renderHook(() => useDebouncedValue("test", 300));

    act(() => {
      unmount();
    });

    expect(clearTimeoutSpy).toHaveBeenCalled();
    clearTimeoutSpy.mockRestore();
  });

  it("resets timer on rapid changes", () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebouncedValue(value, 300),
      { initialProps: { value: "a" } }
    );

    // Change to "b"
    act(() => {
      rerender({ value: "b" });
    });

    // Advance timer but not enough to trigger
    act(() => {
      vi.advanceTimersByTime(150);
    });

    // Should still be "a" (original, timer hasn't fired yet)
    expect(result.current).toBe("a");

    // Change to "c" and let it fire
    act(() => {
      rerender({ value: "c" });
    });

    // Advance past the new timer
    act(() => {
      vi.advanceTimersByTime(300);
    });

    // Should now be "c" (last change)
    expect(result.current).toBe("c");
  });

  it("uses default debounce delay of 300ms", () => {
    const { result, rerender } = renderHook(() => useDebouncedValue("test"));

    act(() => {
      rerender();
    });

    expect(result.current).toBe("test");

    act(() => {
      vi.advanceTimersByTime(299);
    });

    expect(result.current).toBe("test");

    act(() => {
      vi.advanceTimersByTime(1);
    });

    expect(result.current).toBe("test");
  });
});
