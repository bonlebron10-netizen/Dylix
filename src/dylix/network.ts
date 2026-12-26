import { Capacitor, CapacitorHttp } from '@capacitor/core';

import type { ServerCheck } from './types';

/** Accepts "play.example.com" or "https://play.example.com:443". Returns null when it is not usable. */
export function cleanAddress(input: string): string | null {
  const text = input.trim();
  if (!text || /\s/.test(text)) return null;
  try {
    const url = new URL(/^[a-z]+:\/\//i.test(text) ? text : `https://${text}`);
    return url.protocol === 'https:' && url.hostname.includes('.') ? url.origin : null;
  } catch {
    return null;
  }
}

async function getJson(url: string, ms: number): Promise<unknown> {
  if (Capacitor.isNativePlatform()) {
    const r = await CapacitorHttp.get({ url, connectTimeout: ms, readTimeout: ms });
    if (r.status !== 200) throw new Error(`The server answered with code ${r.status}.`);
    return typeof r.data === 'string' ? JSON.parse(r.data) : r.data;
  }
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), ms);
  try {
    const r = await fetch(url, { signal: stop.signal, cache: 'no-store' });
    if (!r.ok) throw new Error(`The server answered with code ${r.status}.`);
    return await r.json();
  } finally {
    clearTimeout(timer);
  }
}

/** Asks a server for its public status. Every number shown comes from the server's own answer. */
export async function checkServer(address: string, timeoutSeconds: number): Promise<ServerCheck> {
  const started = performance.now();
  try {
    const data = (await getJson(`${address}/dynamic.json`, timeoutSeconds * 1000)) as Record<string, unknown>;
    const milliseconds = Math.round(performance.now() - started);
    const players = Number(data?.clients);
    const capacity = Number(data?.sv_maxclients);
    if (!Number.isFinite(players)) return { state: 'offline', detail: 'It answered, but not with a game server status.' };
    return { state: 'online', players, capacity: Number.isFinite(capacity) ? capacity : undefined, milliseconds };
  } catch (error) {
    const known = error instanceof Error && error.message.startsWith('The server answered');
    return { state: 'offline', detail: known ? (error as Error).message : 'No answer. Check the address and your connection.' };
  }
}
