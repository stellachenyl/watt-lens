import "fake-indexeddb/auto";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cacheReadings, loadReadings } from "@/lib/idb";
import type { Reading } from "@/lib/types";

function reading(meterId: string, timestamp: number, value = 10): Reading {
  return { meterId, timestamp, value, rate: value / 60 };
}

async function readAllRaw(meterId: string): Promise<Reading[]> {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open("wattlens-cache");
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  const rows = await new Promise<Reading[]>((resolve, reject) => {
    const req = db
      .transaction("readings", "readonly")
      .objectStore("readings")
      .getAll();
    req.onsuccess = () => resolve(req.result as Reading[]);
    req.onerror = () => reject(req.error);
  });
  db.close();
  return rows.filter((r) => r.meterId === meterId);
}

afterEach(async () => {
  vi.unstubAllGlobals();
  await new Promise<void>((resolve) => {
    const req = indexedDB.deleteDatabase("wattlens-cache");
    req.onsuccess = () => resolve();
    req.onerror = () => resolve();
    req.onblocked = () => resolve();
  });
});

describe("IndexedDB reading cache", () => {
  it("round-trips cached readings per meter (regression: compound-index query)", async () => {
    await cacheReadings([reading("M-EL-001", 1000), reading("M-EL-001", 2000)]);
    const stored = await loadReadings("M-EL-001", 0);
    expect(stored.map((r) => r.timestamp)).toEqual([1000, 2000]);
  });

  it("writes remain intact alongside the fixed read path (raw verification)", async () => {
    await cacheReadings([
      reading("M-EL-001", 2000, 7),
      reading("M-EL-001", 3000, 9),
      reading("M-WA-001", 4000, 3),
    ]);

    const stored = await readAllRaw("M-EL-001");
    expect(stored).toHaveLength(2);
    expect(stored.map((r) => r.timestamp).sort()).toEqual([2000, 3000]);
    expect(stored.find((r) => r.timestamp === 2000)?.value).toBe(7);

    const other = await readAllRaw("M-WA-001");
    expect(other).toHaveLength(1);
  });

  it("returns an empty list for meters with no cached history", async () => {
    await cacheReadings([reading("M-EL-001", 1000)]);
    expect(await loadReadings("M-GHOST", 0)).toEqual([]);
  });

  it("swallows storage failures in cacheReadings so telemetry never breaks the UI", async () => {
    vi.stubGlobal("indexedDB", undefined);
    await expect(cacheReadings([reading("M-EL-001", 1000)])).resolves.toBeUndefined();
  });

  it("degrades to an empty history when IndexedDB is unavailable", async () => {
    vi.stubGlobal("indexedDB", undefined);
    await expect(loadReadings("M-EL-001", 0)).resolves.toEqual([]);
  });
});
