import type { ModCategory, ServerEntry } from './types';

/* Example data. These are not real servers, and the app says so on screen. */
export const DEMO_SERVERS: ServerEntry[] = [
  { id: 'd1', name: 'Violet Coast Roleplay', description: 'Slow, story-first roleplay in a rainy seaside city. Jobs, courts and a player-run radio station.', tags: ['Roleplay'], capacity: 128, featured: true, demo: true, art: 'skyline', hue: 0 },
  { id: 'd2', name: 'Midnight Mile', description: 'Street racing after dark, with ranked sprints and a garage for every driver.', tags: ['Racing'], capacity: 64, featured: true, demo: true, art: 'garage', hue: 0 },
  { id: 'd3', name: 'Harbor District RP', description: 'Dock crews, detectives and small businesses share one tight district.', tags: ['Roleplay'], capacity: 200, featured: true, demo: true, art: 'street', hue: 0 },
  { id: 'd4', name: 'Open Blocks', description: 'Relaxed freeroam with building tools and weekend events.', tags: ['Freeroam'], capacity: 96, demo: true, art: 'skyline', hue: 40 },
  { id: 'd5', name: 'Barrio Eléctrico RP', description: 'Rol en español: empresas, bandas musicales y vida de barrio.', tags: ['Roleplay'], capacity: 150, demo: true, art: 'street', hue: -45 },
  { id: 'd6', name: 'Quai Néon RP', description: 'Serveur de rôle francophone, ambiance polar et police judiciaire.', tags: ['Roleplay'], capacity: 128, demo: true, art: 'skyline', hue: -40 },
  { id: 'd7', name: 'Drift Assembly', description: 'Mountain roads, tandem lobbies and a judge panel every Friday.', tags: ['Racing'], capacity: 48, demo: true, art: 'garage', hue: 50 },
  { id: 'd8', name: 'Rooftop Freeroam', description: 'Parkour routes and photo challenges across the skyline.', tags: ['Freeroam'], capacity: 80, demo: true, art: 'street', hue: 45 },
];

export const MOD_CATEGORIES: ModCategory[] = ['Vehicles', 'Maps', 'Textures', 'Characters', 'Clothing', 'Sounds', 'Graphics', 'Other'];

export interface ExampleMod {
  id: string;
  name: string;
  category: ModCategory;
  description: string;
  version: string;
  art: 'street' | 'skyline' | 'garage' | 'dancersPoster';
  position: string;
}

/* Example mods, to show how the catalog will look. There is nothing to download. */
export const EXAMPLE_MODS: ExampleMod[] = [
  { id: 'e1', name: 'Volt GT', category: 'Vehicles', description: 'A low violet coupe with underglow and a full-width light bar.', version: '0.1', art: 'garage', position: '88% 70%' },
  { id: 'e2', name: 'Bridge Quarter', category: 'Maps', description: 'A waterfront district built around a cable bridge.', version: '0.1', art: 'skyline', position: '50% 40%' },
  { id: 'e3', name: 'Wet Asphalt', category: 'Textures', description: 'Rain-soaked roads that pick up every neon sign.', version: '0.1', art: 'street', position: '30% 100%' },
  { id: 'e4', name: 'Chrome Rider', category: 'Characters', description: 'A dancer in a mirrored helmet and racing suit.', version: '0.1', art: 'dancersPoster', position: '90% 62%' },
  { id: 'e5', name: 'Bolt Sweaters', category: 'Clothing', description: 'Four knit colors with the Dylix bolt on the chest.', version: '0.1', art: 'dancersPoster', position: '22% 62%' },
  { id: 'e6', name: 'Low End Pack', category: 'Sounds', description: 'Engine notes and block-party speakers.', version: '0.1', art: 'dancersPoster', position: '4% 60%' },
  { id: 'e7', name: 'Night Haze', category: 'Graphics', description: 'Deeper fog and softer lights for night driving.', version: '0.1', art: 'street', position: '40% 40%' },
];

export const UPDATES = [
  { version: '1.1.0', title: 'The new Dylix', text: 'New opening, five sections, and a full-screen landscape layout.' },
  { version: '1.1.0', title: 'Game file check', text: 'Add the game file and Dylix confirms that it is complete.' },
  { version: '1.0.0', title: 'First version', text: 'The SA-MP and open.mp companion screen.' },
];
