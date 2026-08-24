"use client";

import { useEffect, useRef, useState } from "react";

export function useThrottledValue<T>(value: T, minIntervalMs: number): T {
  const [throttled, setThrottled] = useState(value);
  const lastEmitted = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const elapsed = Date.now() - lastEmitted.current;
    if (elapsed >= minIntervalMs) {
      lastEmitted.current = Date.now();
      setThrottled(value);
      return;
    }
    timer.current = setTimeout(() => {
      lastEmitted.current = Date.now();
      setThrottled(value);
    }, minIntervalMs - elapsed);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [value, minIntervalMs]);

  return throttled;
}
