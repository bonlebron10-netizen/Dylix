import { useState } from 'react';

import { UPDATES } from '../data';
import { checkClients, engine } from '../engine';
import { GAME_STATES } from '../i18n';
import { readJson, writeJson } from '../storage';
import { useStore, useWords } from '../store';
import { Button, Sheet, Status } from '../ui';
import type { Tone } from '../ui';

export default function PlayPage(): React.JSX.Element {
  const { settings, game, gameState, activity, log, toast, go } = useStore();
  const words = useWords();
  const [sheet, setSheet] = useState(false);
  const [checking, setChecking] = useState(false);
  const [lastLaunch, setLastLaunch] = useState(() => readJson<number | null>('dylix.lastLaunch', null));
  const [fivem, setFivem] = useState(() => checkClients()[0]);
  const time = (at: number) => new Date(at).toLocaleString(settings.language, { dateStyle: 'medium', timeStyle: 'short' });

  const play = async () => {
    if (!engine || !game || gameState !== 'ready') {
      log('Play pressed. Nothing launched: the game is not ready');
      setSheet(true);
      return;
    }
    try {
      await engine.launch({ game: game.blob, server: settings.defaultServer || undefined });
      const now = Date.now();
      writeJson('dylix.lastLaunch', now);
      setLastLaunch(now);
      log(`Game launched with ${engine.name}`);
    } catch {
      log('The game engine could not start the game');
      toast('The game did not start.');
    }
  };

  const check = () => {
    setChecking(true);
    setTimeout(() => {
      const result = checkClients()[0];
      setFivem(result);
      setChecking(false);
      log(result.found ? 'FiveM client found' : 'Checked for FiveM: not detected');
      toast(result.found ? words.ready : result.reason);
    }, 600);
  };

  const fileTone: Tone = gameState === 'ready' ? 'good' : gameState === 'not-found' || gameState === 'missing' ? 'bad' : 'wait';
  const parts: [string, Tone, string][] = [
    [words.launcher, 'good', words.ready],
    [words.gameFile, fileTone, GAME_STATES[settings.language][gameState]],
    [words.client, fivem.found ? 'good' : 'bad', fivem.found ? words.ready : words.notDetected],
    [words.engine, engine ? 'good' : 'bad', engine ? words.ready : words.notConfigured],
  ];
  const list = <dl className="dx-parts">{parts.map(([name, tone, text]) => <div key={name}><dt>{name}</dt><dd><Status tone={tone}>{text}</Status></dd></div>)}</dl>;

  return (
    <div className="dx-play">
      <section className="dx-hero">
        <h1 className="dx-wordmark" data-text="DYLIX">DYLIX</h1>
        {!fivem.found && <div className="dx-alert"><strong>{words.fivemTitle}</strong><p>{words.fivemBody}</p></div>}
        <div className="dx-hero-actions">
          <button type="button" className="dx-play-btn" onClick={play}><span>{words.playGame}</span></button>
          <Button onClick={check} disabled={checking}>{checking ? words.checking : words.checkAgain}</Button>
        </div>
        {list}
      </section>
      <section className="dx-columns">
        <div>
          <h2>{words.updates}</h2>
          <ul className="dx-news">{UPDATES.map((u) => <li key={u.title}><strong>{u.title}</strong><span>{u.text}</span><small>{u.version}</small></li>)}</ul>
        </div>
        <div>
          <h2>{words.lastLaunch}</h2>
          <p>{lastLaunch ? time(lastLaunch) : words.never}</p>
          <h2>{words.activity}</h2>
          {activity.length ? <ul className="dx-log">{activity.slice(0, 5).map((a) => <li key={a.id}><span>{a.text}</span><time>{time(a.at)}</time></li>)}</ul> : <p>{words.noActivity}</p>}
        </div>
      </section>
      {sheet && (
        <Sheet title={words.notReady} onClose={() => setSheet(false)}>
          <p>{words.notReadyBody}</p>
          {list}
          <div className="dx-actions"><Button kind="main" onClick={() => { setSheet(false); go('files'); }}>{words.openFiles}</Button><Button onClick={() => setSheet(false)}>{words.close}</Button></div>
        </Sheet>
      )}
    </div>
  );
}
