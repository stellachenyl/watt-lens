import type { Reading } from "./types";

const DB_NAME = "wattlens-cache";
const DB_VERSION = 2;
const STORE = "readings";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      const tx = request.transaction!;
      let store: IDBObjectStore;
      if (!db.objectStoreNames.contains(STORE)) {
        store = db.createObjectStore(STORE, { keyPath: ["meterId", "timestamp"] });
        store.createIndex("meterId", "meterId", { unique: false });
      } else {
        store = tx.objectStore(STORE);
      }
      if (!store.indexNames.contains("meter_ts")) {
        store.createIndex("meter_ts", ["meterId", "timestamp"], { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function cacheReadings(readings: Reading[]): Promise<void> {
  try {
    const db = await openDb();
    const tx = db.transaction(STORE, "readwrite");
    const store = tx.objectStore(STORE);
    for (const r of readings) store.put(r);
    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
  }
}

export async function loadReadings(meterId: string, sinceMs: number): Promise<Reading[]> {
  try {
    const db = await openDb();
    const tx = db.transaction(STORE, "readonly");
    const index = tx.objectStore(STORE).index("meter_ts");
    const result = await new Promise<Reading[]>((resolve, reject) => {
      const request = index.getAll(
        IDBKeyRange.bound([meterId, sinceMs], [meterId, Number.MAX_SAFE_INTEGER])
      );
      request.onsuccess = () => resolve(request.result as Reading[]);
      request.onerror = () => reject(request.error);
    });
    db.close();
    return result;
  } catch {
    return [];
  }
}
