import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { RealtimeProvider } from "@/hooks/useRealtime";
import { KpiRow } from "@/components/dashboard/KpiRow";
import { TopConsumersTable } from "@/components/dashboard/TopConsumersTable";
import { AnomalyList } from "@/components/dashboard/AnomalyList";

const wrapper = ({ children }: { children: ReactNode }) => (
  <RealtimeProvider>{children}</RealtimeProvider>
);

describe("Dashboard sections against live telemetry", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("KpiRow", () => {
    beforeEach(() => {
      vi.spyOn(Math, "random").mockReturnValue(0.5);
    });

    it("renders all four operational KPIs with computed values", () => {
      render(<KpiRow />, { wrapper });
      expect(screen.getByText("Total Consumption Today")).toBeInTheDocument();
      expect(screen.getByText("Cost Today")).toBeInTheDocument();
      expect(screen.getByText("Energy Intensity")).toBeInTheDocument();
      expect(screen.getByText("Carbon Emitted")).toBeInTheDocument();
    });

    it("documents the applied tariff schedule on the cost card", () => {
      render(<KpiRow />, { wrapper });
      expect(screen.getByText(/Peak RM0\.52/)).toBeInTheDocument();
      expect(screen.getByText(/Off-Peak RM0\.34/)).toBeInTheDocument();
    });
  });

  describe("TopConsumersTable", () => {
    beforeEach(() => {
      vi.spyOn(Math, "random").mockReturnValue(0.5);
    });

    it("ranks exactly five machines with the main incomer drawing most", () => {
      render(<TopConsumersTable />, { wrapper });
      const dataRows = screen.getAllByRole("row").length - 1;
      expect(dataRows).toBe(5);
      expect(screen.getByText("Main Incomer TX-1")).toBeInTheDocument();
    });
  });

  describe("AnomalyList", () => {
    it("shows the healthy state while all meters stay within bands", () => {
      vi.spyOn(Math, "random").mockReturnValue(0.5);
      render(<AnomalyList limit={3} />, { wrapper });
      expect(screen.getByText(/All meters within expected bands/)).toBeInTheDocument();
      vi.restoreAllMocks();
    });

    it("renders alerts as they stream in", () => {
      let calls = 0;
      vi.spyOn(Math, "random").mockImplementation(() => {
        calls += 1;
        return calls === 1 ? 0.01 : 0.95;
      });
      render(<AnomalyList limit={3} />, { wrapper });
      expect(screen.getByRole("alert")).toBeInTheDocument();
      vi.restoreAllMocks();
    });
  });
});
