import { Capacitor } from '@capacitor/core';
import { useCallback, useEffect, useState } from 'react';

import { APP_BUILD, APP_VERSION, DEVELOPER } from '../config';
import { checkClients } from '../engine';
import { GAME_STATES } from '../i18n';
import { cacheSize, clearCache, db, formatBytes, readJson, storageEstimate } from '../storage';
import { useStore, useWords } from '../store';
import type { PageId, ServerEntry } from '../types';
import { Button, Choice, Planned, Row, Sheet, Status, Toggle } from '../ui';

const TABS = ['General', 'Display', 'Performance', 'Game', 'Controls', 'Network', 'Storage', 'About'] as const;
type Tab = (typeof TABS)[number];

function General() {
  const { settings, change, resetSettings, toast } = useStore();
  const words = useWords();
  const pages: PageId[] = ['play', 'servers', 'mods', 'files', 'settings'];
  return (
    <>
      <Row title="Language" note="Changes the opening, the menu and the Play screen. Other screens are in English for now."><Choice label="Language" value={settings.language} options={[['en', 'English'], ['es', 'Español'], ['fr', 'Français']]} onChange={(language) => change({ language })} /></Row>
      <Row title="Theme"><Choice label="Theme" value={settings.theme} options={[['midnight', 'Midnight'], ['black', 'Pure black']]} onChange={(theme) => change({ theme })} /></Row>
      <Row title="Accent color"><Choice label="Accent color" value={settings.accent} options={[['violet', 'Violet'], ['blue', 'Blue'], ['glitch', 'Glitch red']]} onChange={(accent) => change({ accent })} /></Row>
      <Row title="Opening" note="The message, the DLX logo and the dancers."><Choice label="Opening" value={settings.intro} options={[['always', 'Every time'], ['once', 'Only once'], ['off', 'Off']]} onChange={(intro) => change({ intro })} /></Row>
      <Row title="First screen" note="Where Dylix starts."><Choice label="First screen" value={settings.defaultPage} options={pages.map((p) => [p, words[p]])} onChange={(defaultPage) => change({ defaultPage })} /></Row>
      <Planned title="Notifications" note="Needs Apple push notification setup." />
      <Row title="Reset settings" note="Your files and servers stay."><Button onClick={() => { resetSettings(); toast('Settings are back to the start.'); }}>Reset</Button></Row>
    </>
  );
}

function Display() {
  const { settings, change } = useStore();
  const [size, setSize] = useState(() => `${window.innerWidth} × ${window.innerHeight}`);
  useEffect(() => {
    const on = () => setSize(`${window.innerWidth} × ${window.innerHeight}`);
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return (
    <>
      <Row title="Interface size"><Choice label="Interface size" value={settings.scale} options={[[90, 'Small'], [100, 'Normal'], [110, 'Large']]} onChange={(scale) => change({ scale })} /></Row>
      <Row title="Brightness" note="Dims Dylix only. It does not change your iPhone brightness.">
        <input id="brightness" className="dx-range" type="range" min={40} max={100} step={5} aria-label="Brightness" value={settings.brightness} onChange={(e) => change({ brightness: Number(e.target.value) })} />
      </Row>
      <Row title="Interface animations"><Toggle label="Interface animations" on={settings.animations} onChange={(animations) => change({ animations })} /></Row>
      <Row title="Background pictures"><Toggle label="Background pictures" on={settings.backgrounds} onChange={(backgrounds) => change({ backgrounds })} /></Row>
      <Row title="Rain on the Play screen" note="Needs animations, and medium or high quality."><Toggle label="Rain on the Play screen" on={settings.rain} onChange={(rain) => change({ rain })} /></Row>
      <Row title="Full screen and landscape" note="Set inside the iPhone app itself, so there is no switch here."><span>{size}</span></Row>
    </>
  );
}

function Performance({ usage }: { usage: Usage }) {
  const { settings, change } = useStore();
  return (
    <>
      <Row title="Interface quality" note="Lower quality removes rain, blur and glow, and saves battery."><Choice label="Interface quality" value={settings.quality} options={[['low', 'Low'], ['medium', 'Medium'], ['high', 'High']]} onChange={(quality) => change({ quality })} /></Row>
      <Row title="Processor cores"><span>{navigator.hardwareConcurrency || 'Not available'}</span></Row>
      <Row title="Space used by Dylix"><span>{usage.space ? formatBytes(usage.space.used) : 'Not available'}</span></Row>
      <Row title="Background activity" note="Dylix does nothing while it is closed."><Status tone="good">None</Status></Row>
      <Planned title="Game graphics quality" note="Comes with the game engine." />
    </>
  );
}

function Game() {
  const { settings, change, log, gameState, go } = useStore();
  const [servers] = useState(() => readJson<ServerEntry[]>('dylix.servers', []));
  const [last, setLast] = useState('Not checked yet');
  const clients = checkClients();
  return (
    <>
      <Row title="Game file" note="Stored inside Dylix, on this device."><Status tone={gameState === 'ready' ? 'good' : 'wait'}>{GAME_STATES[settings.language][gameState]}</Status><Button onClick={() => go('files')}>Open</Button></Row>
      {clients.map((c) => <Row key={c.id} title={`${c.name} client`} note={c.reason}><Status tone={c.found ? 'good' : 'bad'}>{c.found ? 'Detected' : 'Not detected'}</Status></Row>)}
      <Row title="Check connection" note={`Last check: ${last}`}><Button onClick={() => { setLast(new Date().toLocaleTimeString()); log('Checked FiveM, SA-MP and open.mp: not detected'); }}>Check now</Button></Row>
      <Row title="Default server" note={servers.length ? 'Used when the game can launch.' : 'Add your own server in Servers first.'}>
        {servers.length > 0 && (
          <select id="default-server" className="dx-select" aria-label="Default server" value={settings.defaultServer} onChange={(e) => change({ defaultServer: e.target.value })}>
            <option value="">None</option>{servers.map((s) => <option key={s.id} value={s.address}>{s.name}</option>)}
          </select>
        )}
      </Row>
      <Row title="Protection" note="No security checks are connected yet."><Status tone="idle">Not configured</Status></Row>
      <Planned title="Automatic updates" note="Comes with the first official game file." />
    </>
  );
}

function Controls() {
  const [pad, setPad] = useState<{ name: string; pressed: number[] } | null>(null);
  useEffect(() => {
    const timer = setInterval(() => {
      const found = navigator.getGamepads?.().find((g) => g?.connected);
      setPad(found ? { name: found.id, pressed: found.buttons.flatMap((b, i) => (b.pressed ? [i + 1] : [])) } : null);
    }, 150);
    return () => clearInterval(timer);
  }, []);
  return (
    <>
      <Row title="Controller" note={pad ? pad.name : 'Connect one with Bluetooth, then press any button.'}><Status tone={pad ? 'good' : 'idle'}>{pad ? 'Connected' : 'Not connected'}</Status></Row>
      {pad && <Row title="Button test" note="Press buttons to see them here."><span>{pad.pressed.length ? pad.pressed.join(', ') : 'None pressed'}</span></Row>}
      <Planned title="Touch controls" note="Comes with the game engine." />
      <Planned title="Sensitivity" note="Comes with the game engine." />
      <Planned title="Button layout" note="Comes with the game engine." />
    </>
  );
}

function Network() {
  const { settings, change } = useStore();
  const [online, setOnline] = useState(() => navigator.onLine);
  const [test, setTest] = useState('Not tested yet');
  const [testing, setTesting] = useState(false);
  useEffect(() => {
    const on = () => setOnline(navigator.onLine);
    window.addEventListener('online', on);
    window.addEventListener('offline', on);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', on); };
  }, []);
  const run = async () => {
    setTesting(true);
    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(), settings.timeoutSeconds * 1000);
    try {
      const times: number[] = [];
      for (let i = 0; i < 3; i++) {
        const started = performance.now();
        await fetch('https://www.gstatic.com/generate_204', { mode: 'no-cors', cache: 'no-store', signal: stop.signal });
        times.push(performance.now() - started);
      }
      setTest(`Internet works. Fastest answer: ${Math.round(Math.min(...times))} ms`);
    } catch {
      setTest('No answer from the internet.');
    }
    clearTimeout(timer);
    setTesting(false);
  };
  return (
    <>
      <Row title="Connection"><Status tone={online ? 'good' : 'bad'}>{online ? 'Online' : 'Offline'}</Status></Row>
      <Row title="Network test" note={test}><Button onClick={run} disabled={testing}>{testing ? 'Testing' : 'Run test'}</Button></Row>
      <Row title="Wait for a server" note="How long Dylix waits before it calls a server offline."><Choice label="Wait for a server" value={settings.timeoutSeconds} options={[[5, '5 s'], [10, '10 s'], [20, '20 s']]} onChange={(timeoutSeconds) => change({ timeoutSeconds })} /></Row>
    </>
  );
}

function Storage({ usage, refresh }: { usage: Usage; refresh: () => void }) {
  const { game, activity, clearActivity, toast, log, go } = useStore();
  const [asking, setAsking] = useState(false);
  return (
    <>
      <Row title="Game file"><span>{game ? formatBytes(game.size) : 'None'}</span><Button onClick={() => go('files')}>Manage</Button></Row>
      <Row title="Mod files" note={`${usage.mods.count} saved`}><span>{formatBytes(usage.mods.size)}</span>{usage.mods.count > 0 && <Button kind="danger" onClick={() => setAsking(true)}>Delete all</Button>}</Row>
      <Row title="Cache"><span>{formatBytes(usage.cache)}</span><Button disabled={!usage.cache} onClick={() => void clearCache().then(() => { refresh(); toast('Cache cleared.'); })}>Clear cache</Button></Row>
      <Row title="Recent activity" note={`${activity.length} entries`}><Button disabled={!activity.length} onClick={clearActivity}>Clear</Button></Row>
      <Row title="Total"><span>{usage.space ? `${formatBytes(usage.space.used)}${usage.space.quota ? ` of ${formatBytes(usage.space.quota)} allowed` : ''}` : 'Not available'}</span></Row>
      {asking && (
        <Sheet title="Delete all mod files?" onClose={() => setAsking(false)}>
          <p>{usage.mods.count} saved mod files will be deleted from Dylix.</p>
          <div className="dx-actions"><Button kind="danger" onClick={() => void db.clearMods().then(() => { setAsking(false); refresh(); log('All mod files deleted'); }).catch(() => toast('The files were not deleted.'))}>Delete all</Button><Button onClick={() => setAsking(false)}>Keep them</Button></div>
        </Sheet>
      )}
    </>
  );
}

const LEGAL = {
  'Privacy policy': [
    'Dylix has no accounts, ads or tracking.',
    'Your settings, servers, mods and game file stay on this device. Deleting the app deletes them.',
    'Dylix goes online in three cases: to check a server you added, to download the game file when you ask, and to run the network test, which contacts a Google address.',
  ],
  'Terms of service': [
    'Dylix is an independent project in development, offered as it is.',
    'It is not made by, linked to or approved by Rockstar Games, Take-Two or Cfx.re. GTA and FiveM are names that belong to their owners.',
    'Only add files that you have the right to use.',
  ],
  'Open-source licenses': [
    'React, Ionic, Ionicons, Capacitor and Vite: MIT License.',
    'React Router: MIT License.',
    'Kanit and Barlow typefaces: SIL Open Font License 1.1.',
  ],
};

function About() {
  const [open, setOpen] = useState<keyof typeof LEGAL | null>(null);
  return (
    <>
      <Row title="Dylix version"><span>{APP_VERSION}</span></Row>
      <Row title="Build"><span>{APP_BUILD}</span></Row>
      <Row title="Running on"><span>{{ ios: 'iPhone app', android: 'Android app', web: 'Web browser' }[Capacitor.getPlatform()] ?? 'Unknown'}</span></Row>
      <Row title="Developer"><span>{DEVELOPER}</span></Row>
      <Row title="Project" note="Dylix began as a companion for SA-MP and open.mp. Both are still listed in Settings, Game." />
      {(Object.keys(LEGAL) as (keyof typeof LEGAL)[]).map((k) => <Row key={k} title={k}><Button onClick={() => setOpen(k)}>Read</Button></Row>)}
      {open && <Sheet title={open} onClose={() => setOpen(null)}>{LEGAL[open].map((t) => <p key={t}>{t}</p>)}</Sheet>}
    </>
  );
}

interface Usage { space: { used: number; quota: number } | null; cache: number; mods: { count: number; size: number } }

export default function SettingsPage(): React.JSX.Element {
  const words = useWords();
  const [tab, setTab] = useState<Tab>('General');
  const [usage, setUsage] = useState<Usage>({ space: null, cache: 0, mods: { count: 0, size: 0 } });
  const refresh = useCallback(() => {
    void Promise.all([storageEstimate(), cacheSize(), db.getMods().catch(() => [])]).then(([space, cache, mods]) =>
      setUsage({ space, cache, mods: { count: mods.length, size: mods.reduce((n, m) => n + m.size, 0) } }));
  }, []);
  useEffect(refresh, [refresh]);
  return (
    <div className="dx-page dx-settings">
      <header className="dx-head"><h1>{words.settings}</h1></header>
      <div className="dx-settings-body">
        <div className="dx-tabs" role="group" aria-label="Setting groups">{TABS.map((t) => <button type="button" key={t} aria-pressed={t === tab} onClick={() => setTab(t)}>{t}</button>)}</div>
        <div className="dx-rows" key={tab}>
          {tab === 'General' && <General />}{tab === 'Display' && <Display />}{tab === 'Performance' && <Performance usage={usage} />}{tab === 'Game' && <Game />}
          {tab === 'Controls' && <Controls />}{tab === 'Network' && <Network />}{tab === 'Storage' && <Storage usage={usage} refresh={refresh} />}{tab === 'About' && <About />}
        </div>
      </div>
    </div>
  );
}
