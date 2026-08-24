"use client";

import {
  createContext,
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
import { buildMeterTree, generateHistory, generateReading } from "@/lib/mockData";
import type {
  Anomaly,
  AnomalyStatus,
  Area,
  EnergyType,
  HistoryPoint,
  Line,
  Meter,
  Reading,
} from "@/lib/types";

interface RealtimeState {
  meters: Meter[];
  readings: Map<string, Reading>;
  todayTotals: Map<string, number>;
  anomalies: Anomaly[];
  lastSync: number;
  totalRate: number;
  connected: boolean;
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
  acknowledgeAnomaly: (id: string) => void;
  resolveAnomaly: (id: string) => void;
  setAnomalyStatus: (id: string, status: AnomalyStatus) => void;
  addMeter: (meter: Omit<Meter, "id">) => void;
  updateMeter: (id: string, patch: Partial<Meter>) => void;
  removeMeter: (id: string) => void;
}

const RealtimeContext = createContext<RealtimeContextValue | null>(null);

const ANOMALY_CHANCE = 0.06;
const DISCONNECT_CHANCE = 0.005;
const RECONNECT_AFTER_TICKS = 3;
const HOUR_MS = 3_600_000;
const MAX_COMMIT_INTERVAL_MS = 1000;

function startOfToday(now: number): number {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function RealtimeProvider({ children }: { children: ReactNode }) {
  const tree = useMemo(() => buildMeterTree(), []);
  const initialMeters = useRef(tree.meters);
  const [meters, setMeters] = useState<Meter[]>(tree.meters);
  const [history] = useState<Map<string, HistoryPoint[]>>(() =>
    generateHistory(initialMeters.current)
  );
  const [readings, setReadings] = useState<Map<string, Reading>>(() => new Map());
  const [todayTotals, setTodayTotals] = useState<Map<string, number>>(() => new Map());
  const [anomalies, setAnomalies] = useState<Anomaly[]>([]);
  const [lastSync, setLastSync] = useState<number>(() => Date.now());
  const [connected, setConnected] = useState(true);
  const [energyFilter, setEnergyFilter] = useState<EnergyType | "all">("all");
  const [plantId, setPlantId] = useState<string>("plant-shah-alam");
  const tickCount = useRef(0);
  const missedTicks = useRef(0);
  const connectedRef = useRef(true);
  const lastCommit = useRef(0);
  const pendingCommit = useRef<(() => void) | null>(null);
  const commitTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const metersRef = useRef(meters);

  useEffect(() => {
    metersRef.current = meters;
  }, [meters]);

  useEffect(() => {
    function commit(update: () => void) {
      pendingCommit.current = update;
      const elapsed = Date.now() - lastCommit.current;
      if (elapsed >= MAX_COMMIT_INTERVAL_MS) {
        if (commitTimer.current) {
          clearTimeout(commitTimer.current);
          commitTimer.current = null;
        }
        lastCommit.current = Date.now();
        pendingCommit.current = null;
        update();
        return;
      }
      if (!commitTimer.current) {
        commitTimer.current = setTimeout(() => {
          commitTimer.current = null;
          lastCommit.current = Date.now();
          const fn = pendingCommit.current;
          pendingCommit.current = null;
          fn?.();
        }, MAX_COMMIT_INTERVAL_MS - elapsed);
      }
    }

    function tick() {
      tickCount.current += 1;

      if (!connectedRef.current) {
        missedTicks.current += 1;
        if (missedTicks.current >= RECONNECT_AFTER_TICKS) {
          missedTicks.current = 0;
          connectedRef.current = true;
          setConnected(true);
        } else {
          return;
        }
      } else if (Math.random() < DISCONNECT_CHANCE) {
        connectedRef.current = false;
        setConnected(false);
        return;
      }

      const liveMeters = metersRef.current;
      const newReadings = new Map<string, Reading>();
      let anomalyTriggered = false;
      for (const meter of liveMeters) {
        if (!meter.online) continue;
        const baseline = trailingAverage(history.get(meter.id) ?? []);
        const force = !anomalyTriggered && Math.random() < ANOMALY_CHANCE;
        if (force) anomalyTriggered = true;
        newReadings.set(meter.id, generateReading(meter, baseline, force));
      }

      commit(() => {
        setReadings(newReadings);
        setLastSync(Date.now());

        const isFirstTick = tickCount.current === 1;
        setTodayTotals((prev) => {
          const next = new Map(prev);
          if (isFirstTick) {
            const hoursElapsed = Math.max(
              (Date.now() - startOfToday(Date.now())) / HOUR_MS,
              0
            );
            for (const meter of liveMeters) {
              next.set(meter.id, meter.online ? meter.baselineRate * hoursElapsed : 0);
            }
          } else {
            const deltaHours = TICK_INTERVAL_MS / HOUR_MS;
            next.forEach((total, meterId) => {
              const reading = newReadings.get(meterId);
              if (reading) next.set(meterId, total + reading.value * deltaHours);
            });
            for (const [meterId, reading] of Array.from(newReadings)) {
              if (!next.has(meterId)) next.set(meterId, reading.value * deltaHours);
            }
          }
          return next;
        });
      });

      const readingList = Array.from(newReadings.values());
      const detected = detectAnomalies(liveMeters, readingList, history);
      if (detected.length > 0) {
        setAnomalies((prev) => [...detected, ...prev].slice(0, 20));
      }

      if (tickCount.current % 12 === 0) {
        void cacheReadings(readingList);
      }
    }
    tick();
    const interval = setInterval(tick, TICK_INTERVAL_MS);
    return () => {
      clearInterval(interval);
      if (commitTimer.current) clearTimeout(commitTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [history]);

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
        ? meters
        : meters.filter((m) => m.energyType === energyFilter),
    [energyFilter, meters]
  );

  const setAnomalyStatus = (id: string, status: AnomalyStatus) => {
    setAnomalies((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
  };

  const value = useMemo<RealtimeContextValue>(
    () => ({
      meters,
      areas: tree.areas,
      lines: tree.lines,
      readings,
      todayTotals,
      anomalies,
      lastSync,
      totalRate,
      connected,
      history,
      energyFilter,
      setEnergyFilter,
      plantId,
      setPlantId,
      filteredMeters,
      acknowledgeAnomaly: (id) => setAnomalyStatus(id, "acknowledged"),
      resolveAnomaly: (id) => setAnomalyStatus(id, "resolved"),
      setAnomalyStatus,
      addMeter: (meter) =>
        setMeters((prev) => [
          ...prev,
          { ...meter, id: `M-CUSTOM-${String(prev.length + 1).padStart(3, "0")}` },
        ]),
      updateMeter: (id, patch) =>
        setMeters((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m))),
      removeMeter: (id) => setMeters((prev) => prev.filter((m) => m.id !== id)),
    }),
    [
      tree,
      meters,
      readings,
      todayTotals,
      anomalies,
      lastSync,
      totalRate,
      connected,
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

