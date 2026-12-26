import type { StoredGame, StoredMod } from './types';

/* Small settings go in localStorage. Files go in IndexedDB, on the device. */

export function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* Storage is full or blocked. The app keeps working for this visit. */
  }
}

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') return reject(new Error('This device does not allow file storage.'));
    const request = indexedDB.open('dylix', 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore('game', { keyPath: 'id' });
      request.result.createObjectStore('mods', { keyPath: 'id' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function run<T>(store: 'game' | 'mods', mode: IDBTransactionMode, work: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(store, mode);
      const request = work(tx.objectStore(store));
      // Wait for the whole transaction: only then is the file really saved.
      tx.oncomplete = () => resolve(request.result);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error ?? new Error('Not enough free space.'));
    });
  } finally {
    db.close();
  }
}

export const db = {
  getGame: (): Promise<StoredGame | undefined> => run<StoredGame | undefined>('game', 'readonly', (s) => s.get('game')),
  putGame: (game: StoredGame): Promise<unknown> => run('game', 'readwrite', (s) => s.put(game)),
  clearGame: (): Promise<unknown> => run('game', 'readwrite', (s) => s.clear()),
  getMods: (): Promise<StoredMod[]> => run<StoredMod[]>('mods', 'readonly', (s) => s.getAll()),
  putMod: (mod: StoredMod): Promise<unknown> => run('mods', 'readwrite', (s) => s.put(mod)),
  deleteMod: (id: string): Promise<unknown> => run('mods', 'readwrite', (s) => s.delete(id)),
  clearMods: (): Promise<unknown> => run('mods', 'readwrite', (s) => s.clear()),
};

export async function storageEstimate(): Promise<{ used: number; quota: number } | null> {
  try {
    const e = await navigator.storage.estimate();
    return { used: e.usage ?? 0, quota: e.quota ?? 0 };
  } catch {
    return null;
  }
}

export async function cacheSize(): Promise<number> {
  if (typeof caches === 'undefined') return 0;
  let total = 0;
  try {
    for (const name of await caches.keys()) {
      const cache = await caches.open(name);
      for (const request of await cache.keys()) total += (await (await cache.match(request))?.blob())?.size ?? 0;
    }
  } catch {
    /* Not available here. */
  }
  return total;
}

export async function clearCache(): Promise<void> {
  if (typeof caches === 'undefined') return;
  for (const name of await caches.keys()) await caches.delete(name);
}

export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  const units = ['KB', 'MB', 'GB', 'TB'];
  let i = -1;
  do { n /= 1024; i++; } while (n >= 1024 && i < units.length - 1);
  return `${n < 10 ? n.toFixed(1) : Math.round(n)} ${units[i]}`;
}
