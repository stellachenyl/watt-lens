import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { EmptyState } from "@/components/ui/EmptyState";

describe("EmptyState", () => {
  it("renders with default icon", () => {
    render(<EmptyState title="No data available" />);
    
    expect(screen.getByText("No data available")).toBeInTheDocument();
    expect(screen.getByText("✅")).toBeInTheDocument();
  });

  it("renders custom icon", () => {
    render(<EmptyState icon="📊" title="Custom icon test" />);
    
    expect(screen.getByText("Custom icon test")).toBeInTheDocument();
    expect(screen.getByText("📊")).toBeInTheDocument();
  });

  it("renders description when provided", () => {
    render(
      <EmptyState
        title="No anomalies"
        description="All systems operating normally"
      />
    );
    
    expect(screen.getByText("No anomalies")).toBeInTheDocument();
    expect(screen.getByText("All systems operating normally")).toBeInTheDocument();
  });

  it("does not render description when not provided", () => {
    render(<EmptyState title="No data" />);
    
    expect(screen.getByText("No data")).toBeInTheDocument();
    expect(screen.queryByText(/all systems/i)).not.toBeInTheDocument();
  });

  it("renders action component when provided", () => {
    const handleClick = vi.fn();
    render(
      <EmptyState
        title="No alerts configured"
        action={
          <button onClick={handleClick}>Create Alert</button>
        }
      />
    );
    
    const button = screen.getByText("Create Alert");
    expect(button).toBeInTheDocument();
    
    button.click();
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("does not render action when not provided", () => {
    const { container } = render(<EmptyState title="No data" />);
    
    expect(container.querySelector("button")).not.toBeInTheDocument();
  });

  it("has correct role for screen readers", () => {
    const { container } = render(<EmptyState title="Loading..." />);
    
    const status = container.querySelector('[role="status"]');
    expect(status).toBeInTheDocument();
  });

  it("applies fade-in animation class", () => {
    const { container } = render(<EmptyState title="Test" />);
    
    expect(container.firstChild).toHaveClass("animate-fade-in-up");
  });
});
