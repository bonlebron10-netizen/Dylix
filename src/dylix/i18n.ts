import type { GameState, Language } from './types';

const en = {
  play: 'Play', servers: 'Servers', mods: 'Mods', files: 'Game files', settings: 'Settings',
  introTitle: 'Game still in development',
  introBody: 'When the game file is ready, we will send it to you so you can play.',
  loading: 'Loading', skip: 'Skip',
  playGame: 'Play game', checkAgain: 'Check again', checking: 'Checking',
  fivemTitle: 'FIVEM NOT DETECTED',
  fivemBody: 'FiveM client not found. Please install or locate the required game files.',
  launcher: 'Dylix launcher', gameFile: 'Game file', client: 'FiveM client', engine: 'iPhone game engine',
  ready: 'Ready', notDetected: 'Not detected', notConfigured: 'Not configured',
  lastLaunch: 'Last launch', never: 'The game has not been launched yet',
  updates: 'Latest updates', activity: 'Recent activity', noActivity: 'Nothing yet. What you do in Dylix shows up here.',
  notReady: 'Not ready to play yet',
  notReadyBody: 'Nothing was launched. These parts are needed before the game can start:',
  openFiles: 'Open game files', close: 'Close',
};
type Words = typeof en;

const es: Words = {
  play: 'Jugar', servers: 'Servidores', mods: 'Mods', files: 'Archivos', settings: 'Ajustes',
  introTitle: 'Juego todavía en desarrollo',
  introBody: 'Cuando el archivo del juego esté listo, te lo enviaremos para que puedas jugar.',
  loading: 'Cargando', skip: 'Saltar',
  playGame: 'Jugar', checkAgain: 'Comprobar', checking: 'Comprobando',
  fivemTitle: 'FIVEM NO DETECTADO',
  fivemBody: 'No se encontró el cliente de FiveM. Instala o localiza los archivos necesarios del juego.',
  launcher: 'Launcher Dylix', gameFile: 'Archivo del juego', client: 'Cliente FiveM', engine: 'Motor para iPhone',
  ready: 'Listo', notDetected: 'No detectado', notConfigured: 'Sin configurar',
  lastLaunch: 'Último inicio', never: 'El juego aún no se ha iniciado',
  updates: 'Novedades', activity: 'Actividad reciente', noActivity: 'Nada todavía. Lo que hagas en Dylix aparecerá aquí.',
  notReady: 'Todavía no se puede jugar',
  notReadyBody: 'No se inició nada. Hacen falta estas partes para que el juego arranque:',
  openFiles: 'Abrir archivos', close: 'Cerrar',
};

const fr: Words = {
  play: 'Jouer', servers: 'Serveurs', mods: 'Mods', files: 'Fichiers', settings: 'Réglages',
  introTitle: 'Jeu encore en développement',
  introBody: 'Quand le fichier du jeu sera prêt, nous vous l’enverrons pour que vous puissiez jouer.',
  loading: 'Chargement', skip: 'Passer',
  playGame: 'Jouer', checkAgain: 'Vérifier', checking: 'Vérification',
  fivemTitle: 'FIVEM NON DÉTECTÉ',
  fivemBody: 'Client FiveM introuvable. Installez ou localisez les fichiers de jeu nécessaires.',
  launcher: 'Launcher Dylix', gameFile: 'Fichier du jeu', client: 'Client FiveM', engine: 'Moteur pour iPhone',
  ready: 'Prêt', notDetected: 'Non détecté', notConfigured: 'Non configuré',
  lastLaunch: 'Dernier lancement', never: 'Le jeu n’a pas encore été lancé',
  updates: 'Nouveautés', activity: 'Activité récente', noActivity: 'Rien pour l’instant. Vos actions dans Dylix apparaîtront ici.',
  notReady: 'Pas encore prêt à jouer',
  notReadyBody: 'Rien n’a été lancé. Il manque ces éléments pour démarrer le jeu :',
  openFiles: 'Ouvrir les fichiers', close: 'Fermer',
};

export const WORDS: Record<Language, Words> = { en, es, fr };

export const GAME_STATES: Record<Language, Record<GameState, string>> = {
  en: { 'not-found': 'GAME NOT FOUND', detected: 'GAME DETECTED', verifying: 'VERIFYING FILES', missing: 'FILES MISSING', ready: 'FILES READY' },
  es: { 'not-found': 'JUEGO NO ENCONTRADO', detected: 'JUEGO DETECTADO', verifying: 'VERIFICANDO', missing: 'FALTAN ARCHIVOS', ready: 'ARCHIVOS LISTOS' },
  fr: { 'not-found': 'JEU INTROUVABLE', detected: 'JEU DÉTECTÉ', verifying: 'VÉRIFICATION', missing: 'FICHIERS MANQUANTS', ready: 'FICHIERS PRÊTS' },
};
