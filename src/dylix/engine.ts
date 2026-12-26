/* ============================================================
   The place where a real game engine plugs in later.

   Five different things, kept apart on purpose:
     1. Dylix launcher      - this app. It works today.
     2. Game file           - the file you will share with players.
     3. FiveM client        - a Windows program. It has no iPhone version.
     4. iPhone game engine  - native code that can really run a game on iOS.
     5. Multiplayer         - the code that joins a server.

   When an engine exists, write an object that matches GameEngine
   and put it in `engine` below. The rest of the app reads from here.
   ============================================================ */

export interface GameEngine {
  name: string;
  /** Must only resolve when the game has really started. */
  launch(options: { game: Blob; server?: string }): Promise<void>;
}

export const engine: GameEngine | null = null as GameEngine | null;

export interface ClientCheck {
  id: 'fivem' | 'samp' | 'openmp';
  name: string;
  found: boolean;
  reason: string;
}

/** No client can be found until a native integration is written, so this never says "found". */
export function checkClients(): ClientCheck[] {
  return [
    { id: 'fivem', name: 'FiveM', found: false, reason: 'FiveM is a Windows program and has no iPhone version.' },
    { id: 'samp', name: 'SA-MP', found: false, reason: 'No SA-MP server API is connected yet. Status cannot be verified.' },
    { id: 'openmp', name: 'open.mp', found: false, reason: 'No open.mp integration is connected yet. Status cannot be verified.' },
  ];
}
