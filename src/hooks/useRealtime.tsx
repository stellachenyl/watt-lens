"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { TICK_INTERVAL_MS } from "@/lib/constants";
import { detectAnomalies, trailingAverage } from "@/lib/anomaly";
import { cacheReadings } from "@/lib/idb";
import { buildMeterTree, generateHistory, generateReading, getAreaName, getLineName } from "@/lib/mockData";
import type { Anomaly, Area, EnergyType, HistoryPoint, Line, Meter, Reading } from "@/lib/types";

interface RealtimeState {
  meters: Meter[];
  readings: Map<string, Reading>;
  anomalies: Anomaly[];
  lastSync: number;
  totalRate: number;
  history: Map<string, HistoryPoint[]>;
}

interface RealtimeContextValue extends RealtimeState {
  areas: Area[];
  lines: Line[];
  energyFilter: EnergyType | "all";
  setEnergyFilter: (f: EnergyType | "all") => void;
  plantId: string;
  setPlantId: (id: string) => void;
  filteredMeters: Meter[];
}

const RealtimeContext = createContext<RealtimeContextValue | null>(null);

const ANOMALY_CHANCE = 0.06;

export function RealtimeProvider({ children }: { children: ReactNode }) {
  const tree = useMemo(() => buildMeterTree(), []);
  const [history] = useState<Map<string, HistoryPoint[]>>(() => generateHistory(tree.meters));
  const [readings, setReadings] = useState<Map<string, Reading>>(() => new Map());
  const [anomalies, setAnomalies] = useState<Anomaly[]>([]);
  const [lastSync, setLastSync] = useState<number>(() => Date.now());
  const [energyFilter, setEnergyFilter] = useState<EnergyType | "all">("all");
  const [plantId, setPlantId] = useState<string>("plant-shah-alam");
  const tickCount = useRef(0);

  useEffect(() => {
    function tick() {
      tickCount.current += 1;
      const newReadings = new Map<string, Reading>();
      let anomalyTriggered = false;
      for (const meter of tree.meters) {
        if (!meter.online) continue;
        const baseline = trailingAverage(history.get(meter.id) ?? []);
        const force = !anomalyTriggered && Math.random() < ANOMALY_CHANCE;
        if (force) anomalyTriggered = true;
        newReadings.set(meter.id, generateReading(meter, baseline, force));
      }
      setReadings(newReadings);
      setLastSync(Date.now());

      const readingList = Array.from(newReadings.values());
      const detected = detectAnomalies(tree.meters, readingList, history);
      if (detected.length > 0) {
        setAnomalies((prev) => [...detected, ...prev].slice(0, 20));
      }

      if (tickCount.current % 12 === 0) {
        void cacheReadings(readingList);
      }
    }
    tick();
    const interval = setInterval(tick, TICK_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [history, tree.meters]);

  const totalRate = useMemo(() => {
    let sum = 0;
    readings.forEach((r) => {
      sum += r.value;
    });
    return sum;
  }, [readings]);

  const filteredMeters = useMemo(
    () =>
      energyFilter === "all"
        ? tree.meters
        : tree.meters.filter((m) => m.energyType === energyFilter),
    [energyFilter, tree.meters]
  );

  const value = useMemo<RealtimeContextValue>(
    () => ({
      meters: tree.meters,
      areas: tree.areas,
      lines: tree.lines,
      readings,
      anomalies,
      lastSync,
      totalRate,
      history,
      energyFilter,
      setEnergyFilter,
      plantId,
      setPlantId,
      filteredMeters,
    }),
    [
      tree,
      readings,
      anomalies,
      lastSync,
      totalRate,
      history,
      energyFilter,
      plantId,
      filteredMeters,
    ]
  );

  return <RealtimeContext.Provider value={value}>{children}</RealtimeContext.Provider>;
}

export function useRealtime(): RealtimeContextValue {
  const ctx = useContext(RealtimeContext);
  if (!ctx) throw new Error("useRealtime must be used within RealtimeProvider");
  return ctx;
}

export function useMeterReading(meterId: string): Reading | undefined {
  const { readings } = useRealtime();
  return readings.get(meterId);
}

export function useAreaLabel(): (areaId: string) => string {
  return useCallback(getAreaName, []);
}

export function useLineLabel(): (lineId: string | null) => string | null {
  return useCallback(getLineName, []);
}
