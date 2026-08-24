"use client";

interface AnimatedNumberProps {
  displayValue: string;
  className?: string;
}

export function AnimatedNumber({ displayValue, className }: AnimatedNumberProps) {
  return <span className={className}>{displayValue}</span>;
}

export { useAnimatedValue } from "@/hooks/useAnimatedValue";
