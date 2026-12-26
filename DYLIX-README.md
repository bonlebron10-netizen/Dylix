# Dylix: how to install and change it

## Install
1. Extract the zip over `C:\Users\elyse\Dylix` and accept replacing files. The iPhone settings are already changed.
2. In the VS Code terminal, run these one at a time:
   - `npm.cmd run build`
   - `npx.cmd cap sync ios`
3. Commit and push. Then start a new build in Codemagic.

Git keeps the earlier version of every replaced file.

## Change the background
- **Pictures:** in `public/dylix`, replace `bg-play.jpg` (Play), `bg-servers.jpg` (Servers), `bg-mods.jpg` (Mods), `bg-station.jpg` (Game files) or `bg-highway.jpg` (Settings). Keep the same file name. A wide picture works best, about 1920 x 888.
- **Color:** in `src/pages/Home.css`, change `--dylix-bg`.
- **Launch screen and icon:** replace `splash.png` (2732 x 2732) or `icon.png` (1024 x 1024) in `dylix-ios-art`, then run `node dylix-setup.mjs`.

Build, sync, push and make a new IPA after each change.

## Change the opening
- **Times:** `INTRO_SECONDS` in `src/dylix/config.ts`.
- **Message:** `introTitle` and `introBody` in `src/dylix/i18n.ts`.
- **Video:** `public/dylix/intro.mp4`, at least 1:50 long.

## Add music
Put your song in `public/dylix` with the name `music.mp3`. Turn it on or off in Settings, General.

## Share the game file later
Run `node dylix-game-file.mjs "C:\path\to\your-file" 0.1`. Dylix then checks that each player has the complete file.

## Add a real game engine later
Start in `src/dylix/engine.ts`.
