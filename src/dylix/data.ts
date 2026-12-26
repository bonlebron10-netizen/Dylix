import type { ArtId } from './config';
import type { ModCategory, ServerEntry } from './types';

/* Example data. These are not real servers, and the app says so on screen. */
export const DEMO_SERVERS: ServerEntry[] = [
  { id: 'd1', name: 'Violet Coast Roleplay', description: 'Slow, story-first roleplay in a sunny seaside city. Jobs, courts and a player-run radio station.', tags: ['Roleplay'], capacity: 128, featured: true, demo: true, art: 'servers' },
  { id: 'd2', name: 'Midnight Mile', description: 'Street racing after dark, with ranked sprints and a garage for every driver.', tags: ['Racing'], capacity: 64, featured: true, demo: true, art: 'red' },
  { id: 'd3', name: 'Harbor District RP', description: 'Dock crews, detectives and small businesses share one tight district.', tags: ['Roleplay'], capacity: 200, featured: true, demo: true, art: 'station' },
  { id: 'd4', name: 'Open Blocks', description: 'Relaxed freeroam with building tools and weekend events.', tags: ['Freeroam'], capacity: 96, demo: true, art: 'highway' },
  { id: 'd5', name: 'Barrio Eléctrico RP', description: 'Rol en español: empresas, bandas musicales y vida de barrio.', tags: ['Roleplay'], capacity: 150, demo: true, art: 'green' },
  { id: 'd6', name: 'Quai Néon RP', description: 'Serveur de rôle francophone, ambiance polar et police judiciaire.', tags: ['Roleplay'], capacity: 128, demo: true, art: 'play' },
  { id: 'd7', name: 'Drift Assembly', description: 'Mountain roads, tandem lobbies and a judge panel every Friday.', tags: ['Racing'], capacity: 48, demo: true, art: 'mods' },
  { id: 'd8', name: 'Rooftop Freeroam', description: 'Parkour routes and photo challenges across the city.', tags: ['Freeroam'], capacity: 80, demo: true, art: 'highway' },
];

export const MOD_CATEGORIES: ModCategory[] = ['Vehicles', 'Maps', 'Textures', 'Characters', 'Clothing', 'Sounds', 'Graphics', 'Other'];

export interface ExampleMod {
  id: string;
  name: string;
  category: ModCategory;
  description: string;
  version: string;
  art: ArtId;
  position: string;
  zoom: number;
}

/* Example mods, to show how the catalog will look. There is nothing to download. */
export const EXAMPLE_MODS: ExampleMod[] = [
  { id: 'e1', name: 'Lime Muscle', category: 'Vehicles', description: 'A green muscle car with a tall hood scoop.', version: '0.1', art: 'green', position: '50% 60%', zoom: 110 },
  { id: 'e2', name: 'Coast Crossing', category: 'Maps', description: 'A busy junction beside the beach.', version: '0.1', art: 'servers', position: '50% 90%', zoom: 130 },
  { id: 'e3', name: 'Worn Highway', category: 'Textures', description: 'Cracked concrete lanes and faded paint.', version: '0.1', art: 'highway', position: '30% 100%', zoom: 170 },
  { id: 'e4', name: 'Snow Camo Wrap', category: 'Graphics', description: 'A gray and white camouflage wrap.', version: '0.1', art: 'mods', position: '40% 55%', zoom: 130 },
  { id: 'e5', name: 'Red Street Tuner', category: 'Vehicles', description: 'A red sedan with a big wing and side graphics.', version: '0.1', art: 'red', position: '50% 60%', zoom: 115 },
];

export const UPDATES = [
  { version: '1.2.0', title: 'New opening video', text: 'The Dylix video plays while the launcher loads.' },
  { version: '1.1.0', title: 'The new Dylix', text: 'New opening, five sections, and a full-screen landscape layout.' },
  { version: '1.1.0', title: 'Game file check', text: 'Add the game file and Dylix confirms that it is complete.' },
  { version: '1.0.0', title: 'First version', text: 'The SA-MP and open.mp companion screen.' },
];
