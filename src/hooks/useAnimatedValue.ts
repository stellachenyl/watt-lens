"use client";

import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

const STEP_MS = 30;
const DURATION_MS = 300;

export function useAnimatedValue(value: number): number {
  const reduced = usePrefersReducedMotion();
  const [display, setDisplay] = useState(value);
  const previous = useRef<number | null>(null);

  useEffect(() => {
    const from = previous.current;
    previous.current = value;
    if (from === null || reduced || from === value) {
      setDisplay(value);
      return;
    }
    let step = 0;
    const totalSteps = Math.ceil(DURATION_MS / STEP_MS);
    const timer = setInterval(() => {
      step += 1;
      if (step >= totalSteps) {
        clearInterval(timer);
        setDisplay(value);
        return;
      }
      setDisplay(from + ((value - from) * step) / totalSteps);
    }, STEP_MS);
    return () => clearInterval(timer);
  }, [value, reduced]);

  return display;
}
