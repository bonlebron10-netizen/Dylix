/* ============================================================
   DYLIX - the file to edit when you want to change the basics
   ============================================================ */

export const APP_VERSION = '1.2.0';
export const APP_BUILD = 'Development build';
export const DEVELOPER = 'Dylix Developer';

/** How long each part of the opening lasts, in seconds. */
export const INTRO_SECONDS = {
  text: 5, // black screen with the message
  logo: 7, // the animated DLX logo
  /** The video. Fast devices get one of the first two, slower devices one of the last two. */
  video: { fast: [80, 90], slow: [100, 110] }, // 1:20, 1:30, 1:40 or 1:50
};

/** Everything here lives in the folder: public/dylix */
export const ART = {
  play: './dylix/bg-play.jpg',
  servers: './dylix/bg-servers.jpg',
  mods: './dylix/bg-mods.jpg',
  red: './dylix/bg-red.jpg',
  green: './dylix/bg-green.jpg',
  highway: './dylix/bg-highway.jpg',
  station: './dylix/bg-station.jpg',
};
export type ArtId = keyof typeof ART;

export const LOGO = './dylix/dlx-logo.gif';
export const INTRO_VIDEO = './dylix/intro.mp4';
/** Your song. Put the file in public/dylix with this name. Without it, the opening is silent. */
export const INTRO_MUSIC = './dylix/music.mp3';

/** Describes the game file you will share later. See public/dylix/game-file.json */
export const GAME_FILE_INFO = './dylix/game-file.json';
