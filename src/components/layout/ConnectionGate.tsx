"use client";

import { useRealtime } from "@/hooks/useRealtime";
import { ConnectionBanner } from "./ConnectionBanner";

export function ConnectionGate({ children }: { children: React.ReactNode }) {
  const { connected } = useRealtime();
  return (
    <>
      {!connected && <ConnectionBanner />}
      {children}
    </>
  );
}
