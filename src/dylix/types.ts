export type PageId = 'play' | 'servers' | 'mods' | 'files' | 'settings';
export type Language = 'en' | 'es' | 'fr';

export interface Settings {
  language: Language;
  theme: 'midnight' | 'black';
  accent: 'violet' | 'blue' | 'glitch';
  intro: 'always' | 'once' | 'off';
  defaultPage: PageId;
  animations: boolean;
  scale: 90 | 100 | 110;
  backgrounds: boolean;
  rain: boolean;
  quality: 'low' | 'medium' | 'high';
  brightness: number;
  timeoutSeconds: 5 | 10 | 20;
  defaultServer: string;
}

export interface ActivityItem {
  id: string;
  at: number;
  text: string;
}

/** What public/dylix/game-file.json contains. */
export interface GameFileInfo {
  available: boolean;
  name: string;
  version: string;
  size: number;
  sha256: string;
  url: string;
}

export type GameState = 'not-found' | 'detected' | 'verifying' | 'missing' | 'ready';

export interface StoredGame {
  id: 'game';
  name: string;
  size: number;
  addedAt: number;
  result: 'unchecked' | 'missing' | 'ready';
  blob: Blob;
}

export type ModCategory =
  | 'Vehicles'
  | 'Maps'
  | 'Textures'
  | 'Characters'
  | 'Clothing'
  | 'Sounds'
  | 'Graphics'
  | 'Other';

export interface StoredMod {
  id: string;
  name: string;
  size: number;
  addedAt: number;
  category: ModCategory;
  enabled: boolean;
  blob: Blob;
}

export interface ServerEntry {
  id: string;
  name: string;
  description: string;
  tags: string[];
  capacity?: number;
  featured?: boolean;
  /** true = example data that ships with the app, not a real server */
  demo: boolean;
  address?: string;
  art: 'street' | 'skyline' | 'garage';
  hue: number;
}

export interface ServerCheck {
  state: 'checking' | 'online' | 'offline';
  players?: number;
  capacity?: number;
  milliseconds?: number;
  detail?: string;
}
