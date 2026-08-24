"use client";

interface IndustryBenchmarkCardProps {
  headline: string;
  yourValue: number;
}

export default function IndustryBenchmarkCard({ headline, yourValue }: IndustryBenchmarkCardProps) {
  const benchmark = 0.342;
  return (
    <section className="rounded-lg border border-line bg-surface p-4 shadow-card animate-fade-in-up" aria-label="Industry benchmark">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">Industry Benchmark</h3>
      <p className={`mt-3 font-sans text-sm leading-relaxed ${yourValue > benchmark ? "text-warning" : "text-normal"}`}>
        {headline}
      </p>
      <div className="mt-4 space-y-3 font-mono text-xs">
        <div className="flex justify-between">
          <span className="uppercase tracking-wider text-muted">Your facility</span>
          <span className={`tabular-nums ${yourValue > benchmark ? "text-critical" : "text-normal"}`}>
            {yourValue.toFixed(3)} kWh/unit
          </span>
        </div>
        <div className="flex justify-between">
          <span className="uppercase tracking-wider text-muted">Industry average</span>
          <span className="tabular-nums text-slate-300">{benchmark.toFixed(3)} kWh/unit</span>
        </div>
        <div className="flex justify-between border-t border-line pt-2">
          <span className="uppercase tracking-wider text-muted">Reference set</span>
          <span className="text-slate-400">42 MSIC 28-series plants, 2025 survey</span>
        </div>
      </div>
    </section>
  );
}
