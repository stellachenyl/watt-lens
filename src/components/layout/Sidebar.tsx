"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRealtime } from "@/hooks/useRealtime";
import { SubMeterTree } from "@/components/widgets/SubMeterTree";
import { buildMeterTree } from "@/lib/mockData";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: "▦" },
  { href: "/sub-meters", label: "Sub-Meters", icon: "≡" },
  { href: "/anomalies", label: "Anomalies", icon: "⚠" },
  { href: "/cost-analysis", label: "Cost Analysis", icon: "RM" },
  { href: "/carbon-report", label: "Carbon Report", icon: "CO₂" },
  { href: "/settings", label: "Settings", icon: "⚙" },
] as const;

const TREE = buildMeterTree();

export function Sidebar() {
  const pathname = usePathname();
  const { meters, areas, lines } = useRealtime();

  return (
    <aside
      aria-label="Primary navigation"
      className="flex w-64 shrink-0 flex-col overflow-y-auto border-r border-line bg-surface"
    >
      <nav className="p-3" aria-label="Main sections">
        <ul className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent ${
                    active
                      ? "bg-accent/10 font-semibold text-accent"
                      : "text-slate-400 hover:bg-base hover:text-slate-100"
                  }`}
                >
                  <span aria-hidden className="w-6 text-center font-mono text-xs">
                    {item.icon}
                  </span>
                  {item.label}
                  {item.href === "/anomalies" && (
                    <AnomalyBadge />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-line p-3">
        <h2 className="mb-2 px-1 font-mono text-[10px] uppercase tracking-wider text-muted">
          Meter Hierarchy
        </h2>
        <div className="max-h-[calc(100vh-24rem)] overflow-y-auto pr-1">
          <SubMeterTree
            plantName={TREE.plant.name}
            areas={areas}
            lines={lines}
            meters={meters}
          />
        </div>
      </div>
    </aside>
  );
}

function AnomalyBadge() {
  const { anomalies } = useRealtime();
  if (anomalies.length === 0) return null;
  const critical = anomalies.filter((a) => a.level === "critical").length > 0;
  return (
    <span
      aria-hidden
      className={`ml-auto rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold ${
        critical ? "bg-critical text-white" : "bg-warning/20 text-warning"
      }`}
    >
      {anomalies.length}
    </span>
  );
}
