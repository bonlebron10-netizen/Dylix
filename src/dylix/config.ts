/* ============================================================
   DYLIX - the file to edit when you want to change the basics
   ============================================================ */

export const APP_VERSION = '1.1.0';
export const APP_BUILD = 'Development build';
export const DEVELOPER = 'Dylix Developer';

/** How long each part of the opening lasts, in seconds. */
export const INTRO_SECONDS = {
  text: 5, // black screen with the message
  logo: 7, // the animated DLX logo
  loading: 45, // the dancers, with the loading bar at the bottom
};

/** Everything here lives in the folder: public/dylix */
export const ART = {
  logo: './dylix/dlx-logo.gif',
  dancers: './dylix/dancers.mp4',
  dancersPoster: './dylix/dancers.jpg',
  street: './dylix/bg-street.jpg',
  skyline: './dylix/bg-skyline.jpg',
  garage: './dylix/bg-garage.jpg',
};

/** Describes the game file you will share later. See public/dylix/game-file.json */
export const GAME_FILE_INFO = './dylix/game-file.json';
