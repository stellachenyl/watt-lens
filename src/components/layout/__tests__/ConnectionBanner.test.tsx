import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ConnectionBanner } from "@/components/layout/ConnectionBanner";

describe("ConnectionBanner", () => {
  it("renders warning icon", () => {
    render(<ConnectionBanner />);
    
    expect(screen.getByText("⚠")).toBeInTheDocument();
  });

  it("displays connection lost message", () => {
    render(<ConnectionBanner />);
    
    expect(screen.getByText(/live data stream interrupted/i)).toBeInTheDocument();
    expect(screen.getByText(/showing last known values/i)).toBeInTheDocument();
  });

  it("has status role for accessibility", () => {
    const { container } = render(<ConnectionBanner />);
    
    const status = container.querySelector('[role="status"]');
    expect(status).toBeInTheDocument();
  });

  it("has aria-live for screen reader announcements", () => {
    const { container } = render(<ConnectionBanner />);
    
    const status = container.querySelector('[role="status"]');
    expect(status).toHaveAttribute("aria-live", "polite");
  });

  it("applies warning color classes", () => {
    const { container } = render(<ConnectionBanner />);
    
    expect(container.firstChild).toHaveClass("bg-warning/15");
    expect(container.firstChild).toHaveClass("text-warning");
  });

  it("has slide-in animation", () => {
    const { container } = render(<ConnectionBanner />);
    
    expect(container.firstChild).toHaveClass("animate-slide-up");
  });

  it("is visible in the DOM", () => {
    render(<ConnectionBanner />);
    
    expect(screen.getByText(/live data stream interrupted/i)).toBeInTheDocument();
  });
});
