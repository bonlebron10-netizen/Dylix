import { createContext, useContext } from 'react';

import { WORDS } from './i18n';
import type { ActivityItem, GameFileInfo, GameState, PageId, Settings, StoredGame } from './types';

export const DEFAULT_SETTINGS: Settings = {
  language: 'en',
  theme: 'midnight',
  accent: 'violet',
  intro: 'always',
  defaultPage: 'play',
  animations: true,
  scale: 100,
  backgrounds: true,
  rain: true,
  quality: 'high',
  brightness: 100,
  timeoutSeconds: 10,
  defaultServer: '',
};

export interface Store {
  settings: Settings;
  change: (part: Partial<Settings>) => void;
  resetSettings: () => void;
  page: PageId;
  go: (page: PageId) => void;
  activity: ActivityItem[];
  log: (text: string) => void;
  clearActivity: () => void;
  toast: (text: string) => void;
  /** The game file */
  info: GameFileInfo | null;
  game: StoredGame | null;
  gameState: GameState;
  progress: { kind: 'saving' | 'verifying' | 'downloading'; part: number } | null;
  addGame: (file: Blob, name: string) => Promise<void>;
  verifyGame: () => Promise<void>;
  downloadGame: () => Promise<void>;
  cancelDownload: () => void;
  removeGame: () => Promise<void>;
}

export const StoreContext = createContext<Store | null>(null);

export function useStore(): Store {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useStore must be used inside StoreProvider');
  return store;
}

export function useWords(): (typeof WORDS)['en'] {
  return WORDS[useStore().settings.language];
}
