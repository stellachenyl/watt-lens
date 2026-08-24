"use client";

import { useId, useState, type ReactNode } from "react";

export interface TabItem {
  id: string;
  label: string;
  content?: ReactNode;
}

export interface TabsProps {
  items: TabItem[];
  activeId?: string;
  onChange?: (id: string) => void;
  className?: string;
}

export function Tabs({ items, activeId, onChange, className = "" }: TabsProps) {
  const [internalActive, setInternalActive] = useState(items[0]?.id ?? "");
  const [focusedIndex, setFocusedIndex] = useState(0);
  const active = activeId ?? internalActive;
  const baseId = useId();

  return (
    <div
      role="tablist"
      aria-orientation="horizontal"
      className={`flex overflow-hidden rounded-md border border-line ${className}`}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") setFocusedIndex((i) => Math.min(i + 1, items.length - 1));
        if (e.key === "ArrowLeft") setFocusedIndex((i) => Math.max(i - 1, 0));
      }}
    >
      {items.map((item, i) => {
        const isActive = item.id === active;
        return (
          <button
            key={item.id}
            role="tab"
            id={`${baseId}-tab-${item.id}`}
            aria-selected={isActive}
            tabIndex={i === focusedIndex ? 0 : -1}
            onClick={() => {
              setInternalActive(item.id);
              setFocusedIndex(i);
              onChange?.(item.id);
            }}
            className={`px-4 py-2 text-sm transition-colors focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent ${
              isActive ? "bg-accent/15 text-accent" : "text-muted hover:bg-surface hover:text-slate-200"
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
