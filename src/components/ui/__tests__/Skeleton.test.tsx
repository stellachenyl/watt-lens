import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Skeleton, KpiSkeleton, ChartSkeleton, TableSkeleton } from "@/components/ui/Skeleton";

describe("Skeleton", () => {
  it("renders with default className", () => {
    const { container } = render(<Skeleton />);
    
    expect(container.firstChild).toHaveClass("skeleton");
  });

  it("applies custom className", () => {
    const { container } = render(<Skeleton className="custom-class" />);
    
    expect(container.firstChild).toHaveClass("custom-class");
    expect(container.firstChild).toHaveClass("skeleton");
  });

  it("is hidden from screen readers", () => {
    const { container } = render(<Skeleton />);
    
    expect(container.firstChild).toHaveAttribute("aria-hidden", "true");
  });

  it("has correct role", () => {
    const { container } = render(<Skeleton />);
    
    // Should not have a role attribute (aria-hidden takes precedence)
    expect(container.firstChild).not.toHaveAttribute("role");
  });
});

describe("KpiSkeleton", () => {
  it("renders 4 skeleton cards by default", () => {
    const { container } = render(<KpiSkeleton />);
    
    const skeletons = container.querySelectorAll(".skeleton");
    expect(skeletons).toHaveLength(12); // 4 cards × 3 skeletons each
  });

  it("has status role for accessibility", () => {
    const { container } = render(<KpiSkeleton />);
    
    const status = container.querySelector('[role="status"]');
    expect(status).toBeInTheDocument();
    expect(status?.getAttribute("aria-label")).toBe("Loading KPIs");
  });

  it("renders in a grid layout", () => {
    const { container } = render(<KpiSkeleton />);
    
    const grid = container.querySelector(".grid");
    expect(grid).toBeInTheDocument();
    expect(grid).toHaveClass("grid-cols-4");
  });
});

describe("ChartSkeleton", () => {
  it("renders with default height", () => {
    const { container } = render(<ChartSkeleton />);
    
    const wrapper = container.firstChild;
    expect(wrapper).toHaveClass("h-64");
  });

  it("applies custom height", () => {
    const { container } = render(<ChartSkeleton height="h-96" />);
    
    expect(container.firstChild).toHaveClass("h-96");
  });

  it("has status role for accessibility", () => {
    const { container } = render(<ChartSkeleton />);
    
    const status = container.querySelector('[role="status"]');
    expect(status).toBeInTheDocument();
    expect(status?.getAttribute("aria-label")).toBe("Loading chart");
  });

  it("renders skeleton elements", () => {
    const { container } = render(<ChartSkeleton />);
    
    const skeletons = container.querySelectorAll(".skeleton");
    expect(skeletons).toHaveLength(2); // Title and chart area
  });
});

describe("TableSkeleton", () => {
  it("renders 5 skeleton rows by default", () => {
    const { container } = render(<TableSkeleton />);
    
    const skeletons = container.querySelectorAll(".skeleton");
    expect(skeletons).toHaveLength(5);
  });

  it("renders custom number of rows", () => {
    const { container } = render(<TableSkeleton rows={10} />);
    
    const skeletons = container.querySelectorAll(".skeleton");
    expect(skeletons).toHaveLength(10);
  });

  it("has status role for accessibility", () => {
    const { container } = render(<TableSkeleton />);
    
    const status = container.querySelector('[role="status"]');
    expect(status).toBeInTheDocument();
    expect(status?.getAttribute("aria-label")).toBe("Loading table");
  });
});
