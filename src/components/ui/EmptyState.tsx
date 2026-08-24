"use client";

import type { ReactNode } from "react";

export interface EmptyStateProps {
  icon?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ icon = "✅", title, description, action }: EmptyStateProps) {
  return (
    <div
      role="status"
      className="flex h-56 flex-col items-center justify-center gap-2 rounded-lg border border-line bg-surface px-6 text-center animate-fade-in-up"
    >
      <span aria-hidden className="text-3xl">{icon}</span>
      <p className="font-mono text-sm text-slate-200">{title}</p>
      {description && <p className="max-w-md font-sans text-xs leading-relaxed text-muted">{description}</p>}
      {action}
    </div>
  );
}
