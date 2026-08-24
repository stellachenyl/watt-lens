"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

interface AnimatedBarProps {
  pct: number;
  color: string;
  className?: string;
  style?: CSSProperties;
}

export function AnimatedBar({ pct, color, className = "", style }: AnimatedBarProps) {
  const reduced = usePrefersReducedMotion();
  const [width, setWidth] = useState(() => (reduced ? pct : 0));

  useEffect(() => {
    if (reduced) {
      setWidth(pct);
      return;
    }
    const frame = requestAnimationFrame(() => setWidth(pct));
    return () => cancelAnimationFrame(frame);
  }, [pct, reduced]);

  return (
    <div
      className={`h-full rounded-full transition-[width] duration-600 ease-out ${className}`}
      style={{ width: `${Math.min(width, 100)}%`, backgroundColor: color, transitionDuration: "600ms", ...style }}
    />
  );
}
