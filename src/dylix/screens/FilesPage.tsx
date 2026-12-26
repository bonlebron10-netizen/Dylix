import { useEffect, useRef, useState } from 'react';

import { checkClients, engine } from '../engine';
import { GAME_STATES } from '../i18n';
import { formatBytes, storageEstimate } from '../storage';
import { useStore, useWords } from '../store';
import type { GameState } from '../types';
import { Button, Progress, Row, Sheet, Status } from '../ui';

const HELP: Record<GameState, string> = {
  'not-found': 'Dylix has no game file on this device. When you receive it, add it here.',
  detected: 'A file was added, but it has not been checked against the official one.',
  verifying: 'Comparing your file with the official one. Keep Dylix open.',
  missing: 'This file is incomplete or is not the official one. Remove it and add it again.',
  ready: 'Your file matches the official one exactly.',
};

export default function FilesPage(): React.JSX.Element {
  const { settings, info, game, gameState, progress, addGame, verifyGame, downloadGame, cancelDownload, removeGame } = useStore();
  const words = useWords();
  const picker = useRef<HTMLInputElement>(null);
  const [space, setSpace] = useState<{ used: number; quota: number } | null>(null);
  const [asking, setAsking] = useState(false);
  useEffect(() => { void storageEstimate().then(setSpace); }, [game]);

  const tone = gameState === 'ready' ? 'good' : gameState === 'not-found' || gameState === 'missing' ? 'bad' : 'wait';
  const published = Boolean(info?.available);
  const label = progress ? { saving: 'Saving the file', verifying: 'Verifying', downloading: 'Downloading' }[progress.kind] : '';

  return (
    <div className="dx-page">
      <header className="dx-head"><h1>{words.files}</h1></header>
      <section className={`dx-state dx-state-${tone}`}>
        <div>
          <h2>{GAME_STATES[settings.language][gameState]}</h2>
          <p>{HELP[gameState]}</p>
          {progress && <div className="dx-job"><span>{label}{progress.kind !== 'saving' && ` ${Math.round(progress.part * 100)}%`}</span><Progress part={progress.part} label={label} /></div>}
        </div>
        <div className="dx-actions">
          {progress?.kind === 'downloading' ? <Button onClick={cancelDownload}>Stop download</Button> : !game ? (
            <>
              <Button kind="main" disabled={Boolean(progress)} onClick={() => picker.current?.click()}>Add game file</Button>
              {published && info?.url && <Button disabled={Boolean(progress)} onClick={downloadGame}>Download</Button>}
            </>
          ) : (
            <>
              <Button kind="main" disabled={Boolean(progress)} onClick={verifyGame}>Verify file</Button>
              <Button kind="danger" disabled={Boolean(progress)} onClick={() => setAsking(true)}>Remove</Button>
            </>
          )}
          <input ref={picker} id="game-file" type="file" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void addGame(f, f.name); }} />
        </div>
      </section>
      <div className="dx-columns">
        <div>
          <h2>Your file</h2>
          <div className="dx-rows">
            <Row title="Name"><span>{game?.name ?? 'None'}</span></Row>
            <Row title="Size"><span>{game ? formatBytes(game.size) : 'None'}</span></Row>
            <Row title="Location"><span>{game ? 'Inside Dylix, on this device' : 'None'}</span></Row>
            <Row title="Space used by Dylix"><span>{space ? `${formatBytes(space.used)}${space.quota ? ` of ${formatBytes(space.quota)} allowed` : ''}` : 'Not available'}</span></Row>
          </div>
        </div>
        <div>
          <h2>Official game file</h2>
          <div className="dx-rows">
            <Row title="Status"><Status tone={published ? 'good' : 'wait'}>{published ? 'Available' : 'Still in development'}</Status></Row>
            <Row title="Version"><span>{published ? info?.version : 'Not released'}</span></Row>
            <Row title="Size"><span>{published && info ? formatBytes(info.size) : 'Not released'}</span></Row>
          </div>
        </div>
      </div>
      <h2>What each part is</h2>
      <div className="dx-rows">
        <Row title="Dylix launcher" note="This app. It keeps and checks files."><Status tone="good">Working</Status></Row>
        <Row title="Dylix game file" note="The file that will be sent to players."><Status tone={tone}>{GAME_STATES[settings.language][gameState]}</Status></Row>
        <Row title="GTA V files for PC" note="Made for Windows. An iPhone cannot run them, so Dylix does not use them."><Status tone="idle">Not compatible</Status></Row>
        {checkClients().slice(0, 1).map((c) => <Row key={c.id} title="FiveM client" note={c.reason}><Status tone="bad">Not detected</Status></Row>)}
        <Row title="iPhone game engine" note="Native code that runs the game. It has to be built or licensed first."><Status tone={engine ? 'good' : 'bad'}>{engine ? 'Ready' : 'Not configured'}</Status></Row>
        <Row title="Multiplayer" note="Joining servers comes after the engine."><Status tone="bad">Not configured</Status></Row>
      </div>
      {asking && (
        <Sheet title="Remove the game file?" onClose={() => setAsking(false)}>
          <p>{game?.name} will be deleted from Dylix. You will need the original file to add it again.</p>
          <div className="dx-actions"><Button kind="danger" onClick={() => { setAsking(false); void removeGame(); }}>Remove file</Button><Button onClick={() => setAsking(false)}>Keep it</Button></div>
        </Sheet>
      )}
    </div>
  );
}
