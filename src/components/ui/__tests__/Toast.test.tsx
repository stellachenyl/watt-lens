import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { ToastProvider, useToast } from "@/components/ui/Toast";

function Harness() {
  const { toast } = useToast();
  return (
    <button type="button" onClick={() => toast("critical", "Compressor trip", "Comp-1 exceeded 200% of baseline")}>
      fire
    </button>
  );
}

describe("Toast", () => {
  it("renders a raised toast with title and body inside a live region", () => {
    vi.useFakeTimers();
    render(
      <ToastProvider>
        <Harness />
      </ToastProvider>
    );
    fireEvent.click(screen.getByText("fire"));
    expect(screen.getByText("Compressor trip")).toBeInTheDocument();
    expect(screen.getByText("Comp-1 exceeded 200% of baseline")).toBeInTheDocument();
    expect(screen.getAllByRole("status").length).toBeGreaterThan(0);
    vi.useRealTimers();
  });

  it("auto-dismisses toasts after six seconds", () => {
    vi.useFakeTimers();
    render(
      <ToastProvider>
        <Harness />
      </ToastProvider>
    );
    fireEvent.click(screen.getByText("fire"));
    act(() => {
      vi.advanceTimersByTime(6000);
    });
    expect(screen.queryByText("Compressor trip")).not.toBeInTheDocument();
    vi.useRealTimers();
  });

  it("caps the visible stack at five messages", () => {
    vi.useFakeTimers();
    function Spammer() {
      const { toast } = useToast();
      return (
        <button
          type="button"
          onClick={() => {
            for (let i = 1; i <= 8; i++) toast("info", `Alert ${i}`);
          }}
        >
          spam
        </button>
      );
    }
    render(
      <ToastProvider>
        <Spammer />
      </ToastProvider>
    );
    fireEvent.click(screen.getByText("spam"));
    expect(screen.queryByText("Alert 1")).not.toBeInTheDocument();
    expect(screen.queryByText("Alert 3")).not.toBeInTheDocument();
    expect(screen.getByText("Alert 4")).toBeInTheDocument();
    expect(screen.getByText("Alert 8")).toBeInTheDocument();
    vi.useRealTimers();
  });
});
