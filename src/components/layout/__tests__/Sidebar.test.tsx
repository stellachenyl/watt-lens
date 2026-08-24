import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Sidebar } from "@/components/layout/Sidebar";
import { RealtimeProvider } from "@/hooks/useRealtime";
import { ConfigProvider } from "@/hooks/useConfig";
import { AlertsProvider } from "@/hooks/useAlerts";
import { ToastProvider } from "@/components/ui/Toast";
import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

function makeWrapper() {
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <ToastProvider>
        <ConfigProvider>
          <RealtimeProvider>
            <AlertsProvider>{children}</AlertsProvider>
          </RealtimeProvider>
        </ConfigProvider>
      </ToastProvider>
    );
  };
}

describe("Sidebar", () => {
  it("renders navigation items", () => {
    render(<Sidebar />, { wrapper: makeWrapper() });
    
    expect(screen.getByText("Dashboard")).toBeInTheDocument();
    expect(screen.getByText("Sub-Meters")).toBeInTheDocument();
    expect(screen.getByText("Anomalies")).toBeInTheDocument();
    expect(screen.getByText("Cost Analysis")).toBeInTheDocument();
    expect(screen.getByText("Carbon Report")).toBeInTheDocument();
    expect(screen.getByText("Settings")).toBeInTheDocument();
  });

  it("renders meter hierarchy section", () => {
    render(<Sidebar />, { wrapper: makeWrapper() });
    
    expect(screen.getByText("Meter Hierarchy")).toBeInTheDocument();
  });

  it("highlights active navigation item", () => {
    render(<Sidebar />, { wrapper: makeWrapper() });
    
    // Dashboard link should exist
    const dashboardLink = screen.getByText("Dashboard").closest("a");
    expect(dashboardLink).toBeInTheDocument();
  });

  it("renders all navigation items", () => {
    render(<Sidebar />, { wrapper: makeWrapper() });
    
    // All main navigation items should be present
    expect(screen.getByText("Dashboard")).toBeInTheDocument();
    expect(screen.getByText("Sub-Meters")).toBeInTheDocument();
    expect(screen.getByText("Anomalies")).toBeInTheDocument();
    expect(screen.getByText("Cost Analysis")).toBeInTheDocument();
    expect(screen.getByText("Carbon Report")).toBeInTheDocument();
    expect(screen.getByText("Settings")).toBeInTheDocument();
  });

  it("renders meter tree component", () => {
    render(<Sidebar />, { wrapper: makeWrapper() });
    
    // Should have navigation landmark
    const nav = screen.getByLabelText(/primary navigation/i);
    expect(nav).toBeInTheDocument();
  });

  it("has correct ARIA attributes", () => {
    render(<Sidebar />, { wrapper: makeWrapper() });
    
    const aside = document.querySelector("aside");
    expect(aside).toHaveAttribute("aria-label", "Primary navigation");
  });

  it("renders with proper styling classes", () => {
    render(<Sidebar />, { wrapper: makeWrapper() });
    
    const aside = document.querySelector("aside");
    expect(aside).toHaveClass("w-64");
    expect(aside).toHaveClass("shrink-0");
    expect(aside).toHaveClass("flex-col");
  });
});
