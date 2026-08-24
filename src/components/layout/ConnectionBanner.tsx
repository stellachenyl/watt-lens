"use client";

export function ConnectionBanner() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex h-8 shrink-0 items-center justify-center gap-2 bg-warning/15 px-4 font-mono text-xs text-warning animate-slide-up"
    >
      <span aria-hidden>⚠</span>
      Live data stream interrupted. Showing last known values.
    </div>
  );
}
