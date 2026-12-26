import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';

import { GAME_FILE_INFO } from './config';
import { hashBlob } from './sha256';
import { db, readJson, writeJson } from './storage';
import { DEFAULT_SETTINGS, StoreContext } from './store';
import type { Store } from './store';
import type { ActivityItem, GameFileInfo, GameState, PageId, Settings, StoredGame } from './types';

const message = (error: unknown) => (error instanceof Error && error.message ? error.message : 'Something went wrong.');

export default function StoreProvider({ children }: { children: ReactNode }): React.JSX.Element {
  const [settings, setSettings] = useState<Settings>(() => ({ ...DEFAULT_SETTINGS, ...readJson<Partial<Settings>>('dylix.settings', {}) }));
  const [page, setPage] = useState<PageId>(settings.defaultPage);
  const [activity, setActivity] = useState<ActivityItem[]>(() => readJson<ActivityItem[]>('dylix.activity', []));
  const [note, setNote] = useState<{ id: number; text: string } | null>(null);
  const [info, setInfo] = useState<GameFileInfo | null>(null);
  const [game, setGame] = useState<StoredGame | null>(null);
  const [progress, setProgress] = useState<Store['progress']>(null);
  const abort = useRef<AbortController | null>(null);
  const busy = useRef(false);

  useEffect(() => writeJson('dylix.settings', settings), [settings]);
  useEffect(() => writeJson('dylix.activity', activity), [activity]);

  const toast = useCallback((text: string) => setNote({ id: Date.now(), text }), []);
  useEffect(() => {
    if (!note) return;
    const timer = setTimeout(() => setNote(null), 3600);
    return () => clearTimeout(timer);
  }, [note]);

  const log = useCallback((text: string) => {
    const at = Date.now();
    setActivity((old) => [{ id: `${at}-${Math.random().toString(36).slice(2, 7)}`, at, text }, ...old].slice(0, 30));
  }, []);

  useEffect(() => {
    let alive = true;
    fetch(GAME_FILE_INFO, { cache: 'no-store' })
      .then((r) => r.json())
      .then((data: GameFileInfo) => alive && setInfo(data))
      .catch(() => undefined);
    db.getGame()
      .then((saved) => alive && saved && setGame(saved))
      .catch(() => undefined);
    return () => { alive = false; };
  }, []);

  const verify = useCallback(async (target: StoredGame) => {
    if (!info?.available || !info.sha256) {
      toast('The official game file is not out yet, so there is nothing to compare with.');
      return;
    }
    setProgress({ kind: 'verifying', part: 0 });
    try {
      const good = target.size === info.size && (await hashBlob(target.blob, (part) => setProgress({ kind: 'verifying', part }))) === info.sha256.toLowerCase();
      const next: StoredGame = { ...target, result: good ? 'ready' : 'missing' };
      await db.putGame(next);
      setGame(next);
      log(good ? 'Game file verified: complete' : 'Game file verified: incomplete or different');
    } catch (error) {
      toast(message(error));
    } finally {
      setProgress(null);
    }
  }, [info, log, toast]);

  const save = useCallback(async (file: Blob, name: string) => {
    setProgress({ kind: 'saving', part: 0 });
    try {
      const next: StoredGame = { id: 'game', name, size: file.size, addedAt: Date.now(), result: 'unchecked', blob: file };
      await db.putGame(next);
      setGame(next);
      log(`Game file added: ${name}`);
      setProgress(null);
      if (info?.available) await verify(next);
    } catch (error) {
      toast(`The file was not saved. ${message(error)}`);
    } finally {
      setProgress(null);
    }
  }, [info, log, toast, verify]);

  /** Only one file job at a time. */
  const once = useCallback(async (job: () => Promise<void>) => {
    if (busy.current) return;
    busy.current = true;
    try { await job(); } finally { busy.current = false; }
  }, []);

  const download = useCallback(async () => {
    if (!info?.available || !info.url) return;
    const stop = new AbortController();
    abort.current = stop;
    setProgress({ kind: 'downloading', part: 0 });
    let file: Blob | null = null;
    try {
      const r = await fetch(info.url, { signal: stop.signal });
      if (!r.ok || !r.body) throw new Error(`The download failed with code ${r.status}.`);
      const reader = r.body.getReader();
      const parts: Uint8Array<ArrayBuffer>[] = [];
      let got = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        parts.push(value as Uint8Array<ArrayBuffer>);
        got += value.length;
        setProgress({ kind: 'downloading', part: info.size ? Math.min(1, got / info.size) : 0 });
      }
      file = new Blob(parts);
    } catch (error) {
      toast(stop.signal.aborted ? 'Download stopped. Nothing was saved.' : `Download failed. ${message(error)}`);
    } finally {
      abort.current = null;
      setProgress(null);
    }
    if (file) await save(file, info.name);
  }, [info, save, toast]);

  const store = useMemo<Store>(() => {
    const gameState: GameState =
      progress?.kind === 'verifying' ? 'verifying' : !game ? 'not-found' : game.result === 'unchecked' ? 'detected' : game.result;
    return {
      settings,
      change: (part) => setSettings((old) => ({ ...old, ...part })),
      resetSettings: () => setSettings(DEFAULT_SETTINGS),
      page,
      go: setPage,
      activity, log, clearActivity: () => setActivity([]), toast,
      info, game, gameState, progress,
      addGame: (file, name) => once(() => save(file, name)),
      verifyGame: () => once(async () => { if (game) await verify(game); }),
      downloadGame: () => once(download),
      cancelDownload: () => abort.current?.abort(),
      removeGame: () => once(async () => {
        try {
          await db.clearGame();
          setGame(null);
          log('Game file removed');
        } catch (error) {
          toast(message(error));
        }
      }),
    };
  }, [settings, page, activity, log, toast, info, game, progress, once, save, verify, download]);

  return (
    <StoreContext.Provider value={store}>
      {children}
      <div className="dx-toast-area" role="status">{note && <div className="dx-toast" key={note.id}>{note.text}</div>}</div>
    </StoreContext.Provider>
  );
}
