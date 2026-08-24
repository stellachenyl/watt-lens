"use client";

export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`skeleton ${className}`} />;
}

export function KpiSkeleton() {
  return (
    <div className="grid grid-cols-4 gap-4" role="status" aria-label="Loading KPIs">
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="rounded-lg border border-line bg-surface p-4">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="mt-3 h-7 w-32" />
          <Skeleton className="mt-3 h-2 w-full" />
        </div>
      ))}
    </div>
  );
}

export function ChartSkeleton({ height = "h-64" }: { height?: string }) {
  return (
    <div role="status" aria-label="Loading chart" className={`rounded-lg border border-line bg-surface p-4 ${height}`}>
      <Skeleton className="h-3 w-40" />
      <Skeleton className="mt-4 h-[80%] w-full" />
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div role="status" aria-label="Loading table" className="space-y-2">
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className="h-10 w-full" />
      ))}
    </div>
  );
}
